const express = require("express");
const {
  DEFAULT_SERVICES_PAGE_CONFIG,
} = require("../constants/defaultServicesPage");
const { readServicesPageConfig } = require("../lib/servicesPageStore");

const router = express.Router();

/**
 * GET /api/services-page
 * Public endpoint returning the active Services Page configuration.
 */
router.get("/", async (_req, res) => {
  try {
    const data = await readServicesPageConfig();
    res.json(data);
  } catch (error) {
    console.error(
      "Failed to fetch services page config, using defaults:",
      error.message
    );
    res.json({
      config: DEFAULT_SERVICES_PAGE_CONFIG,
      updatedAt: null,
    });
  }
});

module.exports = router;
