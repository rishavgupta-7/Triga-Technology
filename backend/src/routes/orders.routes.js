const express = require("express");
const { createServiceOrder } = require("../lib/serviceOrdersStore");
const { sendOrderNotificationEmail } = require("../lib/mailer");

const router = express.Router();

/**
 * POST /api/orders
 * Public endpoint receiving customer service order submissions from OrderServicePage.
 */
router.post("/", async (req, res) => {
  try {
    const order = await createServiceOrder(req.body);

    let emailNotification = { sent: false };
    try {
      emailNotification = await sendOrderNotificationEmail(order);
    } catch (mailError) {
      console.error("Failed to send order notification email:", mailError);
      emailNotification = {
        sent: false,
        reason: mailError.message || "Email delivery failed.",
      };
    }

    return res.status(201).json({ order, emailNotification });
  } catch (error) {
    const status = error.status || 500;
    if (status >= 500) {
      console.error("Failed to create service order:", error);
    }
    return res.status(status).json({
      error: error.message || "Failed to submit order request.",
    });
  }
});

module.exports = router;
