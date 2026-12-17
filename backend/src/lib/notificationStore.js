const { prisma, pool } = require("./prisma");

const GMAIL_RE = /^[^\s@]+@(gmail\.com|googlemail\.com)$/i;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

let tableReady = false;
let ensureTablePromise = null;

function isMissingTableError(error) {
  const code = error?.code || error?.cause?.code;
  const msg = String(error?.message || "");
  return code === "P2021" || code === "42P01" || /does not exist/i.test(msg);
}

function asString(value, fallback = "") {
  return typeof value === "string" ? value.trim() : fallback;
}

async function ensureNotificationSettingsTable() {
  if (tableReady) return;
  if (!ensureTablePromise) {
    ensureTablePromise = (async () => {
      const client = await pool.connect();
      try {
        await client.query("SELECT pg_advisory_lock(790909)");
        try {
          await client.query(`
            CREATE TABLE IF NOT EXISTS "NotificationSettings" (
              "id" INTEGER NOT NULL DEFAULT 1,
              "primaryGmail" TEXT NOT NULL DEFAULT '',
              "secondaryEmail" TEXT NOT NULL DEFAULT '',
              "thirdEmail" TEXT NOT NULL DEFAULT '',
              "senderGmail" TEXT NOT NULL DEFAULT '',
              "smtpPass" TEXT NOT NULL DEFAULT '',
              "enabled" BOOLEAN NOT NULL DEFAULT true,
              "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
              CONSTRAINT "NotificationSettings_pkey" PRIMARY KEY ("id")
            )
          `);
          tableReady = true;
        } finally {
          await client.query("SELECT pg_advisory_unlock(790909)").catch(() => {});
        }
      } catch (error) {
        if (error?.code === "23505" || error?.code === "42P07") {
          tableReady = true;
          return;
        }
        throw error;
      } finally {
        client.release();
        ensureTablePromise = null;
      }
    })();
  }
  await ensureTablePromise;
}

function defaultSettingsRecord() {
  const envGmail = asString(
    process.env.NOTIFICATION_GMAIL || process.env.GMAIL_USER || "",
    ""
  );
  return {
    id: 1,
    primaryGmail: GMAIL_RE.test(envGmail) ? envGmail : "",
    secondaryEmail: "",
    thirdEmail: "",
    senderGmail: asString(
      process.env.GMAIL_USER || process.env.SMTP_USER || "",
      ""
    ),
    smtpPass: "",
    enabled: true,
    updatedAt: null,
  };
}

async function readNotificationSettingsRaw() {
  if (prisma.notificationSettings) {
    try {
      const record = await prisma.notificationSettings.findUnique({
        where: { id: 1 },
      });
      tableReady = true;
      return record || defaultSettingsRecord();
    } catch (error) {
      if (!isMissingTableError(error)) throw error;
    }
  }

  await ensureNotificationSettingsTable();
  const result = await pool.query(
    'SELECT * FROM "NotificationSettings" WHERE "id" = 1 LIMIT 1'
  );
  return result.rows[0] || defaultSettingsRecord();
}

function toPublicNotificationSettings(record) {
  const r = record || defaultSettingsRecord();
  const envUser = asString(
    process.env.GMAIL_USER || process.env.SMTP_USER || "",
    ""
  );
  const envPass = asString(
    process.env.GMAIL_APP_PASSWORD || process.env.SMTP_PASS || "",
    ""
  );
  return {
    primaryGmail: r.primaryGmail || "",
    secondaryEmail: r.secondaryEmail || "",
    thirdEmail: r.thirdEmail || "",
    senderGmail: r.senderGmail || "",
    enabled: typeof r.enabled === "boolean" ? r.enabled : true,
    hasSmtpPass: Boolean(r.smtpPass),
    envSmtpConfigured: Boolean(envUser && envPass),
    updatedAt: r.updatedAt || null,
  };
}

async function readNotificationSettings() {
  const record = await readNotificationSettingsRaw();
  return toPublicNotificationSettings(record);
}

function validateAndBuildSettings(input, existing) {
  const raw = input && typeof input === "object" ? input : {};

  const primaryGmail = asString(raw.primaryGmail, "").toLowerCase();
  const secondaryEmail = asString(raw.secondaryEmail, "").toLowerCase();
  const thirdEmail = asString(raw.thirdEmail, "").toLowerCase();
  const senderGmail = asString(raw.senderGmail, "").toLowerCase();
  const enabled = typeof raw.enabled === "boolean" ? raw.enabled : true;

  if (!primaryGmail) {
    const err = new Error(
      "Primary Gmail (Email #1) is compulsory for order notifications."
    );
    err.status = 400;
    throw err;
  }

  if (!GMAIL_RE.test(primaryGmail)) {
    const err = new Error(
      "Primary Email #1 must be a valid Gmail address (ending with @gmail.com)."
    );
    err.status = 400;
    throw err;
  }

  if (secondaryEmail && !EMAIL_RE.test(secondaryEmail)) {
    const err = new Error("Notification Email #2 is not a valid email address.");
    err.status = 400;
    throw err;
  }

  if (thirdEmail && !EMAIL_RE.test(thirdEmail)) {
    const err = new Error("Notification Email #3 is not a valid email address.");
    err.status = 400;
    throw err;
  }

  if (senderGmail && !EMAIL_RE.test(senderGmail)) {
    const err = new Error("Sender Gmail address is not a valid email address.");
    err.status = 400;
    throw err;
  }

  let smtpPass = existing?.smtpPass || "";
  if (raw.clearSmtpPass === true) {
    smtpPass = "";
  } else if (typeof raw.smtpPass === "string" && raw.smtpPass.trim() !== "") {
    smtpPass = raw.smtpPass.replace(/\s+/g, "");
  }

  return {
    primaryGmail,
    secondaryEmail,
    thirdEmail,
    senderGmail,
    smtpPass,
    enabled,
  };
}

async function writeNotificationSettings(rawInput) {
  const existing = await readNotificationSettingsRaw();
  const data = validateAndBuildSettings(rawInput, existing);

  if (prisma.notificationSettings) {
    try {
      const saved = await prisma.notificationSettings.upsert({
        where: { id: 1 },
        update: data,
        create: { id: 1, ...data },
      });
      tableReady = true;
      return toPublicNotificationSettings(saved);
    } catch (error) {
      if (!isMissingTableError(error)) throw error;
    }
  }

  await ensureNotificationSettingsTable();
  const result = await pool.query(
    `INSERT INTO "NotificationSettings"
      ("id", "primaryGmail", "secondaryEmail", "thirdEmail", "senderGmail", "smtpPass", "enabled", "updatedAt")
     VALUES (1, $1, $2, $3, $4, $5, $6, NOW())
     ON CONFLICT ("id")
     DO UPDATE SET
       "primaryGmail" = EXCLUDED."primaryGmail",
       "secondaryEmail" = EXCLUDED."secondaryEmail",
       "thirdEmail" = EXCLUDED."thirdEmail",
       "senderGmail" = EXCLUDED."senderGmail",
       "smtpPass" = EXCLUDED."smtpPass",
       "enabled" = EXCLUDED."enabled",
       "updatedAt" = NOW()
     RETURNING *`,
    [
      data.primaryGmail,
      data.secondaryEmail,
      data.thirdEmail,
      data.senderGmail,
      data.smtpPass,
      data.enabled,
    ]
  );
  return toPublicNotificationSettings(result.rows[0]);
}

module.exports = {
  readNotificationSettingsRaw,
  readNotificationSettings,
  writeNotificationSettings,
  toPublicNotificationSettings,
};
