const { prisma, pool } = require("./prisma");
const {
  DEFAULT_SERVICES_PAGE_CONFIG,
} = require("../constants/defaultServicesPage");
const { sanitizeServicesPageConfig } = require("./servicesPageConfig");

let tableReady = false;
let ensureTablePromise = null;

function isMissingTableError(error) {
  const code = error?.code || error?.cause?.code;
  const msg = String(error?.message || "");
  return code === "P2021" || code === "42P01" || /does not exist/i.test(msg);
}

async function ensureServicesPageTable() {
  if (tableReady) return;
  if (!ensureTablePromise) {
    ensureTablePromise = (async () => {
      const client = await pool.connect();
      try {
        await client.query("SELECT pg_advisory_lock(750505)");
        try {
          await client.query(`
            CREATE TABLE IF NOT EXISTS "ServicesPageConfig" (
              "id" INTEGER NOT NULL DEFAULT 1,
              "config" JSONB NOT NULL,
              "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
              CONSTRAINT "ServicesPageConfig_pkey" PRIMARY KEY ("id")
            )
          `);
          tableReady = true;
        } finally {
          await client.query("SELECT pg_advisory_unlock(750505)").catch(() => {});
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

async function readServicesPageConfig() {
  if (prisma.servicesPageConfig) {
    try {
      const record = await prisma.servicesPageConfig.findUnique({
        where: { id: 1 },
      });
      tableReady = true;
      return {
        config: sanitizeServicesPageConfig(
          record ? record.config : DEFAULT_SERVICES_PAGE_CONFIG
        ),
        updatedAt: record?.updatedAt || null,
      };
    } catch (error) {
      if (!isMissingTableError(error)) throw error;
    }
  }

  await ensureServicesPageTable();
  const result = await pool.query(
    'SELECT "config", "updatedAt" FROM "ServicesPageConfig" WHERE "id" = 1 LIMIT 1'
  );
  const row = result.rows[0] || null;
  return {
    config: sanitizeServicesPageConfig(
      row ? row.config : DEFAULT_SERVICES_PAGE_CONFIG
    ),
    updatedAt: row?.updatedAt || null,
  };
}

async function writeServicesPageConfig(rawConfig) {
  const sanitized = sanitizeServicesPageConfig(rawConfig);

  if (prisma.servicesPageConfig) {
    try {
      const saved = await prisma.servicesPageConfig.upsert({
        where: { id: 1 },
        update: { config: sanitized },
        create: { id: 1, config: sanitized },
      });
      tableReady = true;
      return {
        config: saved.config,
        updatedAt: saved.updatedAt,
      };
    } catch (error) {
      if (!isMissingTableError(error)) throw error;
    }
  }

  await ensureServicesPageTable();
  const result = await pool.query(
    `INSERT INTO "ServicesPageConfig" ("id", "config", "updatedAt")
     VALUES (1, $1::jsonb, NOW())
     ON CONFLICT ("id")
     DO UPDATE SET "config" = EXCLUDED."config", "updatedAt" = NOW()
     RETURNING "config", "updatedAt"`,
    [JSON.stringify(sanitized)]
  );
  const row = result.rows[0];
  return {
    config: row.config,
    updatedAt: row.updatedAt,
  };
}

async function resetServicesPageConfig() {
  return writeServicesPageConfig(DEFAULT_SERVICES_PAGE_CONFIG);
}

module.exports = {
  readServicesPageConfig,
  writeServicesPageConfig,
  resetServicesPageConfig,
};
