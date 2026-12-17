const express = require("express");
const { prisma } = require("../lib/prisma");
const { DEFAULT_FIRST_SECTION_CONFIG } = require("../constants/defaultFirstSection");
const { sanitizeFirstSectionConfig } = require("../lib/firstSectionConfig");

const router = express.Router();

/**
 * GET /api/first-section
 * Public endpoint returning the active hero / first-section configuration.
 */
router.get("/", async (_req, res) => {
  try {
    const record = await prisma.firstSectionConfig.findUnique({
      where: { id: 1 },
    });

    const config = sanitizeFirstSectionConfig(
      record ? record.config : DEFAULT_FIRST_SECTION_CONFIG
    );

    res.json({
      config,
      updatedAt: record?.updatedAt || null,
    });
  } catch (error) {
    console.error("Failed to fetch first section config, using defaults:", error.message);
    res.json({
      config: DEFAULT_FIRST_SECTION_CONFIG,
      updatedAt: null,
    });
  }
});

module.exports = router;
