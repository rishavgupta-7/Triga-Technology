const { prisma, pool } = require("./prisma");
const {
  DEFAULT_THIRD_SECTION_CONFIG,
} = require("../constants/defaultThirdSection");
const { sanitizeThirdSectionConfig } = require("./thirdSectionConfig");

let tableReady = false;
let ensureTablePromise = null;

function isMissingTableError(error) {
  const code = error?.code || error?.cause?.code;
  const msg = String(error?.message || "");
  return code === "P2021" || code === "42P01" || /does not exist/i.test(msg);
}

async function ensureThirdSectionTable() {
  if (tableReady) return;
  if (!ensureTablePromise) {
    ensureTablePromise = (async () => {
      const client = await pool.connect();
      try {
        await client.query("SELECT pg_advisory_lock(730303)");
        try {
          await client.query(`
            CREATE TABLE IF NOT EXISTS "ThirdSectionConfig" (
              "id" INTEGER NOT NULL DEFAULT 1,
              "config" JSONB NOT NULL,
              "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
              CONSTRAINT "ThirdSectionConfig_pkey" PRIMARY KEY ("id")
            )
          `);
          tableReady = true;
        } finally {
          await client.query("SELECT pg_advisory_unlock(730303)").catch(() => {});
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

async function readThirdSectionConfig() {
  if (prisma.thirdSectionConfig) {
    try {
      const record = await prisma.thirdSectionConfig.findUnique({
        where: { id: 1 },
      });
      tableReady = true;
      return {
        config: sanitizeThirdSectionConfig(
          record ? record.config : DEFAULT_THIRD_SECTION_CONFIG
        ),
        updatedAt: record?.updatedAt || null,
      };
    } catch (error) {
      if (!isMissingTableError(error)) throw error;
    }
  }

  await ensureThirdSectionTable();
  const result = await pool.query(
    'SELECT "config", "updatedAt" FROM "ThirdSectionConfig" WHERE "id" = 1 LIMIT 1'
  );
  const row = result.rows[0] || null;
  return {
    config: sanitizeThirdSectionConfig(
      row ? row.config : DEFAULT_THIRD_SECTION_CONFIG
    ),
    updatedAt: row?.updatedAt || null,
  };
}

async function writeThirdSectionConfig(rawConfig) {
  const sanitized = sanitizeThirdSectionConfig(rawConfig);

  if (prisma.thirdSectionConfig) {
    try {
      const saved = await prisma.thirdSectionConfig.upsert({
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

  await ensureThirdSectionTable();
  const result = await pool.query(
    `INSERT INTO "ThirdSectionConfig" ("id", "config", "updatedAt")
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

async function resetThirdSectionConfig() {
  return writeThirdSectionConfig(DEFAULT_THIRD_SECTION_CONFIG);
}

module.exports = {
  readThirdSectionConfig,
  writeThirdSectionConfig,
  resetThirdSectionConfig,
};
