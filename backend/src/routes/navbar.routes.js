const express = require("express");
const { prisma } = require("../lib/prisma");
const { DEFAULT_NAVBAR_CONFIG } = require("../constants/defaultNavbar");
const { sanitizeNavbarConfig } = require("../lib/navbarConfig");

const router = express.Router();

/**
 * GET /api/navbar
 * Public endpoint returning the active navbar configuration.
 */
router.get("/", async (_req, res) => {
  try {
    const record = await prisma.navbarConfig.findUnique({
      where: { id: 1 },
    });

    const config = sanitizeNavbarConfig(
      record ? record.config : DEFAULT_NAVBAR_CONFIG
    );

    res.json({
      config,
      updatedAt: record?.updatedAt || null,
    });
  } catch (error) {
    console.error("Failed to fetch navbar config, using defaults:", error.message);
    res.json({
      config: DEFAULT_NAVBAR_CONFIG,
      updatedAt: null,
    });
  }
});

module.exports = router;
