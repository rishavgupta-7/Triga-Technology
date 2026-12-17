const express = require("express");
const { DEFAULT_FOOTER_CONFIG } = require("../constants/defaultFooter");
const { readFooterConfig } = require("../lib/footerStore");

const router = express.Router();

/**
 * GET /api/footer
 * Public endpoint returning the active Footer configuration.
 */
router.get("/", async (_req, res) => {
  try {
    const data = await readFooterConfig();
    res.json(data);
  } catch (error) {
    console.error(
      "Failed to fetch footer config, using defaults:",
      error.message
    );
    res.json({
      config: DEFAULT_FOOTER_CONFIG,
      updatedAt: null,
    });
  }
});

module.exports = router;
