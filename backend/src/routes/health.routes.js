const express = require("express");
const { prisma } = require("../lib/prisma");

const router = express.Router();

/**
 * GET /api/health
 * Verifies API liveness and PostgreSQL connectivity via Prisma.
 */
router.get("/", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({
      status: "ok",
      database: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(503).json({
      status: "degraded",
      database: "disconnected",
      error: error.message,
      timestamp: new Date().toISOString(),
    });
  }
});

module.exports = router;
