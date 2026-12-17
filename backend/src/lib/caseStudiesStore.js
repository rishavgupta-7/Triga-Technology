const { prisma, pool } = require("./prisma");
const {
  DEFAULT_CASE_STUDIES_CONFIG,
} = require("../constants/defaultCaseStudies");
const { sanitizeCaseStudiesConfig } = require("./caseStudiesConfig");

let tableReady = false;
let ensureTablePromise = null;

function isMissingTableError(error) {
  const code = error?.code || error?.cause?.code;
  const msg = String(error?.message || "");
  return code === "P2021" || code === "42P01" || /does not exist/i.test(msg);
}

async function ensureCaseStudiesTable() {
  if (tableReady) return;
  if (!ensureTablePromise) {
    ensureTablePromise = (async () => {
      const client = await pool.connect();
      try {
        await client.query("SELECT pg_advisory_lock(760606)");
        try {
          await client.query(`
            CREATE TABLE IF NOT EXISTS "CaseStudiesConfig" (
              "id" INTEGER NOT NULL DEFAULT 1,
              "config" JSONB NOT NULL,
              "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
              CONSTRAINT "CaseStudiesConfig_pkey" PRIMARY KEY ("id")
            )
          `);
          tableReady = true;
        } finally {
          await client.query("SELECT pg_advisory_unlock(760606)").catch(() => {});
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

async function readCaseStudiesConfig() {
  if (prisma.caseStudiesConfig) {
    try {
      const record = await prisma.caseStudiesConfig.findUnique({
        where: { id: 1 },
      });
      tableReady = true;
      return {
        config: sanitizeCaseStudiesConfig(
          record ? record.config : DEFAULT_CASE_STUDIES_CONFIG
        ),
        updatedAt: record?.updatedAt || null,
      };
    } catch (error) {
      if (!isMissingTableError(error)) throw error;
    }
  }

  await ensureCaseStudiesTable();
  const result = await pool.query(
    'SELECT "config", "updatedAt" FROM "CaseStudiesConfig" WHERE "id" = 1 LIMIT 1'
  );
  const row = result.rows[0] || null;
  return {
    config: sanitizeCaseStudiesConfig(
      row ? row.config : DEFAULT_CASE_STUDIES_CONFIG
    ),
    updatedAt: row?.updatedAt || null,
  };
}

async function writeCaseStudiesConfig(rawConfig) {
  const sanitized = sanitizeCaseStudiesConfig(rawConfig);

  if (prisma.caseStudiesConfig) {
    try {
      const saved = await prisma.caseStudiesConfig.upsert({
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

  await ensureCaseStudiesTable();
  const result = await pool.query(
    `INSERT INTO "CaseStudiesConfig" ("id", "config", "updatedAt")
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

async function resetCaseStudiesConfig() {
  return writeCaseStudiesConfig(DEFAULT_CASE_STUDIES_CONFIG);
}

module.exports = {
  readCaseStudiesConfig,
  writeCaseStudiesConfig,
  resetCaseStudiesConfig,
};
