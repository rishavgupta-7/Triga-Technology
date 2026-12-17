const { prisma, pool } = require("./prisma");
const {
  DEFAULT_FOURTH_SECTION_CONFIG,
} = require("../constants/defaultFourthSection");
const { sanitizeFourthSectionConfig } = require("./fourthSectionConfig");

let tableReady = false;
let ensureTablePromise = null;

function isMissingTableError(error) {
  const code = error?.code || error?.cause?.code;
  const msg = String(error?.message || "");
  return code === "P2021" || code === "42P01" || /does not exist/i.test(msg);
}

async function ensureFourthSectionTable() {
  if (tableReady) return;
  if (!ensureTablePromise) {
    ensureTablePromise = (async () => {
      const client = await pool.connect();
      try {
        await client.query("SELECT pg_advisory_lock(740404)");
        try {
          await client.query(`
            CREATE TABLE IF NOT EXISTS "FourthSectionConfig" (
              "id" INTEGER NOT NULL DEFAULT 1,
              "config" JSONB NOT NULL,
              "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
              CONSTRAINT "FourthSectionConfig_pkey" PRIMARY KEY ("id")
            )
          `);
          tableReady = true;
        } finally {
          await client.query("SELECT pg_advisory_unlock(740404)").catch(() => {});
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

async function readFourthSectionConfig() {
  if (prisma.fourthSectionConfig) {
    try {
      const record = await prisma.fourthSectionConfig.findUnique({
        where: { id: 1 },
      });
      tableReady = true;
      return {
        config: sanitizeFourthSectionConfig(
          record ? record.config : DEFAULT_FOURTH_SECTION_CONFIG
        ),
        updatedAt: record?.updatedAt || null,
      };
    } catch (error) {
      if (!isMissingTableError(error)) throw error;
    }
  }

  await ensureFourthSectionTable();
  const result = await pool.query(
    'SELECT "config", "updatedAt" FROM "FourthSectionConfig" WHERE "id" = 1 LIMIT 1'
  );
  const row = result.rows[0] || null;
  return {
    config: sanitizeFourthSectionConfig(
      row ? row.config : DEFAULT_FOURTH_SECTION_CONFIG
    ),
    updatedAt: row?.updatedAt || null,
  };
}

async function writeFourthSectionConfig(rawConfig) {
  const sanitized = sanitizeFourthSectionConfig(rawConfig);

  if (prisma.fourthSectionConfig) {
    try {
      const saved = await prisma.fourthSectionConfig.upsert({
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

  await ensureFourthSectionTable();
  const result = await pool.query(
    `INSERT INTO "FourthSectionConfig" ("id", "config", "updatedAt")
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

async function resetFourthSectionConfig() {
  return writeFourthSectionConfig(DEFAULT_FOURTH_SECTION_CONFIG);
}

module.exports = {
  readFourthSectionConfig,
  writeFourthSectionConfig,
  resetFourthSectionConfig,
};
