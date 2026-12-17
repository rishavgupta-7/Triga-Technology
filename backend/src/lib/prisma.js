const { Pool } = require("pg");
const { PrismaPg } = require("@prisma/adapter-pg");
const { PrismaClient } = require("@prisma/client");

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL environment variable is not set.");
}

/**
 * Builds pg.Pool options for localhost, Render internal DB URLs, and remote TLS databases.
 * @param {string} urlString
 * @returns {import("pg").PoolConfig}
 */
function buildPoolConfig(urlString) {
  const config = { connectionString: urlString };
  const rejectUnauthorized =
    process.env.DATABASE_SSL_REJECT_UNAUTHORIZED === "true";

  if (process.env.DATABASE_SSL === "false") {
    config.ssl = false;
    return config;
  }

  if (process.env.DATABASE_SSL === "true") {
    config.ssl = { rejectUnauthorized };
    return config;
  }

  try {
    const parsed = new URL(urlString);
    const sslMode = (parsed.searchParams.get("sslmode") || "").toLowerCase();
    const sslParam = (parsed.searchParams.get("ssl") || "").toLowerCase();
    const hostname = parsed.hostname || "";
    const isLocalHost = ["localhost", "127.0.0.1", "::1", "[::1]"].includes(
      hostname
    );
    // Single-label hosts (e.g. Render internal dpg-xxxx-a or Docker service names) do not require TLS.
    const isInternalSingleLabelHost = Boolean(hostname) && !hostname.includes(".");

    if (sslMode === "disable" || sslParam === "false") {
      config.ssl = false;
    } else if (sslMode === "verify-full" || sslMode === "verify-ca") {
      config.ssl = { rejectUnauthorized: true };
    } else if (sslMode || sslParam === "true") {
      config.ssl = { rejectUnauthorized };
    } else if (!isLocalHost && !isInternalSingleLabelHost) {
      config.ssl = { rejectUnauthorized };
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
