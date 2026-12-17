const express = require("express");
const {
  DEFAULT_CASE_STUDIES_CONFIG,
} = require("../constants/defaultCaseStudies");
const { readCaseStudiesConfig } = require("../lib/caseStudiesStore");

const router = express.Router();

/**
 * GET /api/case-studies
 * Public endpoint returning all project case study pages and shared layout settings.
 */
router.get("/", async (_req, res) => {
  try {
    const data = await readCaseStudiesConfig();
    res.json(data);
  } catch (error) {
    console.error(
      "Failed to fetch case studies config, using defaults:",
      error.message
    );
    res.json({
      config: DEFAULT_CASE_STUDIES_CONFIG,
      updatedAt: null,
    });
  }
});

module.exports = router;
