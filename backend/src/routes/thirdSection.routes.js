const express = require("express");
const {
  DEFAULT_THIRD_SECTION_CONFIG,
} = require("../constants/defaultThirdSection");
const { readThirdSectionConfig } = require("../lib/thirdSectionStore");

const router = express.Router();

/**
 * GET /api/third-section
 * Public endpoint returning the active third-section (Selected Work / Our Projects) configuration.
 */
router.get("/", async (_req, res) => {
  try {
    const data = await readThirdSectionConfig();
    res.json(data);
  } catch (error) {
    console.error(
      "Failed to fetch third section config, using defaults:",
      error.message
    );
    res.json({
      config: DEFAULT_THIRD_SECTION_CONFIG,
      updatedAt: null,
    });
  }
});

module.exports = router;
