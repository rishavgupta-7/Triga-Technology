const { prisma, pool } = require("./prisma");
const {
  DEFAULT_ORDER_PAGE_CONFIG,
} = require("../constants/defaultOrderPage");
const { sanitizeOrderPageConfig } = require("./orderPageConfig");

let tableReady = false;
let ensureTablePromise = null;

function isMissingTableError(error) {
  const code = error?.code || error?.cause?.code;
  const msg = String(error?.message || "");
  return code === "P2021" || code === "42P01" || /does not exist/i.test(msg);
}

async function ensureOrderPageTable() {
  if (tableReady) return;
  if (!ensureTablePromise) {
    ensureTablePromise = (async () => {
      const client = await pool.connect();
      try {
        await client.query("SELECT pg_advisory_lock(780808)");
        try {
          await client.query(`
            CREATE TABLE IF NOT EXISTS "OrderPageConfig" (
              "id" INTEGER NOT NULL DEFAULT 1,
              "config" JSONB NOT NULL,
              "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
              CONSTRAINT "OrderPageConfig_pkey" PRIMARY KEY ("id")
            )
          `);
          tableReady = true;
        } finally {
          await client.query("SELECT pg_advisory_unlock(780808)").catch(() => {});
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

async function readOrderPageConfig() {
  if (prisma.orderPageConfig) {
    try {
      const record = await prisma.orderPageConfig.findUnique({
        where: { id: 1 },
      });
      tableReady = true;
      return {
        config: sanitizeOrderPageConfig(
          record ? record.config : DEFAULT_ORDER_PAGE_CONFIG
        ),
        updatedAt: record?.updatedAt || null,
      };
    } catch (error) {
      if (!isMissingTableError(error)) throw error;
    }
  }

  await ensureOrderPageTable();
  const result = await pool.query(
    'SELECT "config", "updatedAt" FROM "OrderPageConfig" WHERE "id" = 1 LIMIT 1'
  );
  const row = result.rows[0] || null;
  return {
    config: sanitizeOrderPageConfig(
      row ? row.config : DEFAULT_ORDER_PAGE_CONFIG
    ),
    updatedAt: row?.updatedAt || null,
  };
}

async function writeOrderPageConfig(rawConfig) {
  const sanitized = sanitizeOrderPageConfig(rawConfig);

  if (prisma.orderPageConfig) {
    try {
      const saved = await prisma.orderPageConfig.upsert({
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

  await ensureOrderPageTable();
  const result = await pool.query(
    `INSERT INTO "OrderPageConfig" ("id", "config", "updatedAt")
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

async function resetOrderPageConfig() {
  return writeOrderPageConfig(DEFAULT_ORDER_PAGE_CONFIG);
}

module.exports = {
  readOrderPageConfig,
  writeOrderPageConfig,
  resetOrderPageConfig,
};
