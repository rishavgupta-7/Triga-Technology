const express = require("express");
const {
  DEFAULT_ORDER_PAGE_CONFIG,
} = require("../constants/defaultOrderPage");
const { readOrderPageConfig } = require("../lib/orderPageStore");

const router = express.Router();

/**
 * GET /api/order-page
 * Public endpoint returning the active Order Service Page & form configuration.
 */
router.get("/", async (_req, res) => {
  try {
    const data = await readOrderPageConfig();
    res.json(data);
  } catch (error) {
    console.error(
      "Failed to fetch order page config, using defaults:",
      error.message
    );
    res.json({
      config: DEFAULT_ORDER_PAGE_CONFIG,
      updatedAt: null,
    });
  }
});

module.exports = router;
