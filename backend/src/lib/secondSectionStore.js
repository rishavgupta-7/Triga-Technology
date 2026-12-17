const { prisma, pool } = require("./prisma");
const {
  DEFAULT_SECOND_SECTION_CONFIG,
} = require("../constants/defaultSecondSection");
const { sanitizeSecondSectionConfig } = require("./secondSectionConfig");

async function readSecondSectionConfig() {
  if (prisma.secondSectionConfig) {
    const record = await prisma.secondSectionConfig.findUnique({
      where: { id: 1 },
    });
    return {
      config: sanitizeSecondSectionConfig(
        record ? record.config : DEFAULT_SECOND_SECTION_CONFIG
      ),
      updatedAt: record?.updatedAt || null,
    };
  }

  // Fallback to pg pool if Prisma Client was regenerated while server was running
  const result = await pool.query(
    'SELECT "config", "updatedAt" FROM "SecondSectionConfig" WHERE "id" = 1 LIMIT 1'
  );
  const row = result.rows[0] || null;
  return {
    config: sanitizeSecondSectionConfig(
      row ? row.config : DEFAULT_SECOND_SECTION_CONFIG
    ),
    updatedAt: row?.updatedAt || null,
  };
}

async function writeSecondSectionConfig(rawConfig) {
  const sanitized = sanitizeSecondSectionConfig(rawConfig);

  if (prisma.secondSectionConfig) {
    const saved = await prisma.secondSectionConfig.upsert({
      where: { id: 1 },
      update: { config: sanitized },
      create: { id: 1, config: sanitized },
    });
    return {
      config: saved.config,
      updatedAt: saved.updatedAt,
    };
  }

  const result = await pool.query(
    `INSERT INTO "SecondSectionConfig" ("id", "config", "updatedAt")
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

async function resetSecondSectionConfig() {
  return writeSecondSectionConfig(DEFAULT_SECOND_SECTION_CONFIG);
}

module.exports = {
  readSecondSectionConfig,
  writeSecondSectionConfig,
  resetSecondSectionConfig,
};
