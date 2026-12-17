const { Pool } = require("pg");
const { PrismaPg } = require("@prisma/adapter-pg");
const { PrismaClient } = require("@prisma/client");

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL environment variable is not set.");
}

/**
 * Builds pg.Pool options, enabling TLS automatically for remote databases
 * when no explicit ssl/sslmode query parameter is present in DATABASE_URL.
 * @param {string} urlString
 * @returns {import("pg").PoolConfig}
 */
function buildPoolConfig(urlString) {
  const config = { connectionString: urlString };

  try {
    const parsed = new URL(urlString);
    const hasSslParam =
      parsed.searchParams.has("sslmode") || parsed.searchParams.has("ssl");
    const isLocalHost = ["localhost", "127.0.0.1", "::1", "[::1]"].includes(
      parsed.hostname
    );

    if (!hasSslParam && !isLocalHost) {
      config.ssl = true;
    }
  } catch {
    // Fall back to raw connectionString if URL parsing fails.
  }

  return config;
}

const pool = new Pool(buildPoolConfig(connectionString));
const adapter = new PrismaPg(pool);

const globalForPrisma = globalThis;

/** @type {import("@prisma/client").PrismaClient} */
const prisma =
  globalForPrisma.__prisma ||
  new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.__prisma = prisma;
}

/**
 * Gracefully disconnects Prisma Client and closes the PostgreSQL pool.
 */
async function disconnectPrisma() {
  await prisma.$disconnect();
  await pool.end();
}

module.exports = { prisma, pool, disconnectPrisma };
