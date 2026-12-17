const express = require("express");
const {
  DEFAULT_SECOND_SECTION_CONFIG,
} = require("../constants/defaultSecondSection");
const { readSecondSectionConfig } = require("../lib/secondSectionStore");

const router = express.Router();

/**
 * GET /api/second-section
 * Public endpoint returning the active second-section (Services Showcase) configuration.
 */
router.get("/", async (_req, res) => {
  try {
    const data = await readSecondSectionConfig();
    res.json(data);
  } catch (error) {
    console.error(
      "Failed to fetch second section config, using defaults:",
      error.message
    );
    res.json({
      config: DEFAULT_SECOND_SECTION_CONFIG,
      updatedAt: null,
    });
  }
});

module.exports = router;
