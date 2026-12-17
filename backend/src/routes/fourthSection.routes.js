const express = require("express");
const {
  DEFAULT_FOURTH_SECTION_CONFIG,
} = require("../constants/defaultFourthSection");
const { readFourthSectionConfig } = require("../lib/fourthSectionStore");

const router = express.Router();

/**
 * GET /api/fourth-section
 * Public endpoint returning the active fourth-section (Testimonials) configuration.
 */
router.get("/", async (_req, res) => {
  try {
    const data = await readFourthSectionConfig();
    res.json(data);
  } catch (error) {
    console.error(
      "Failed to fetch fourth section config, using defaults:",
      error.message
    );
    res.json({
      config: DEFAULT_FOURTH_SECTION_CONFIG,
      updatedAt: null,
    });
  }
});

module.exports = router;
