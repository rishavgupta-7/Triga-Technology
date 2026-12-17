const express = require("express");
const { prisma } = require("../lib/prisma");
const { requireAdmin } = require("../middleware/auth.middleware");
const { DEFAULT_NAVBAR_CONFIG } = require("../constants/defaultNavbar");
const { sanitizeNavbarConfig } = require("../lib/navbarConfig");
const { DEFAULT_FIRST_SECTION_CONFIG } = require("../constants/defaultFirstSection");
const { sanitizeFirstSectionConfig } = require("../lib/firstSectionConfig");
const {
  readSecondSectionConfig,
  writeSecondSectionConfig,
  resetSecondSectionConfig,
} = require("../lib/secondSectionStore");
const {
  readThirdSectionConfig,
  writeThirdSectionConfig,
  resetThirdSectionConfig,
} = require("../lib/thirdSectionStore");
const {
  readFourthSectionConfig,
  writeFourthSectionConfig,
  resetFourthSectionConfig,
} = require("../lib/fourthSectionStore");
const {
  readServicesPageConfig,
  writeServicesPageConfig,
  resetServicesPageConfig,
} = require("../lib/servicesPageStore");
const {
  readCaseStudiesConfig,
  writeCaseStudiesConfig,
  resetCaseStudiesConfig,
} = require("../lib/caseStudiesStore");
const {
  listServiceOrders,
  updateServiceOrder,
  deleteServiceOrder,
} = require("../lib/serviceOrdersStore");
const {
  readOrderPageConfig,
  writeOrderPageConfig,
  resetOrderPageConfig,
} = require("../lib/orderPageStore");
const {
  readNotificationSettings,
  writeNotificationSettings,
} = require("../lib/notificationStore");
const { sendTestNotificationEmail } = require("../lib/mailer");
const {
  readFooterConfig,
  writeFooterConfig,
  resetFooterConfig,
} = require("../lib/footerStore");

const router = express.Router();

router.use(requireAdmin);

/**
 * GET /api/admin/overview
 * Returns protected database and system overview metrics for the admin panel.
 */
router.get("/overview", async (req, res) => {
  const [userCount, adminCount, users] = await Promise.all([
    prisma.user.count(),
    prisma.admin.count(),
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      select: {
        id: true,
        email: true,
        name: true,
        createdAt: true,
      },
    }),
  ]);

  res.json({
    admin: req.admin,
    stats: {
      userCount,
      adminCount,
      uptimeSeconds: Math.floor(process.uptime()),
      database: "connected",
    },
    recentUsers: users,
  });
});

/**
 * GET /api/admin/navbar
 * Returns the persisted navbar configuration for editing.
 */
router.get("/navbar", async (_req, res) => {
  const record = await prisma.navbarConfig.findUnique({
    where: { id: 1 },
  });

  res.json({
    config: sanitizeNavbarConfig(record ? record.config : DEFAULT_NAVBAR_CONFIG),
    updatedAt: record?.updatedAt || null,
  });
});

/**
 * PUT /api/admin/navbar
 * Validates and persists navbar configuration changes to PostgreSQL.
 */
router.put("/navbar", async (req, res) => {
  const payload = req.body?.config ?? req.body;

  if (!payload || typeof payload !== "object") {
    return res.status(400).json({ error: "Valid navbar config object is required." });
  }

  const sanitized = sanitizeNavbarConfig(payload);

  const saved = await prisma.navbarConfig.upsert({
    where: { id: 1 },
    update: { config: sanitized },
    create: { id: 1, config: sanitized },
  });

  return res.json({
    config: saved.config,
    updatedAt: saved.updatedAt,
  });
});

/**
 * POST /api/admin/navbar/reset
 * Resets the navbar configuration back to defaults.
 */
router.post("/navbar/reset", async (_req, res) => {
  const saved = await prisma.navbarConfig.upsert({
    where: { id: 1 },
    update: { config: DEFAULT_NAVBAR_CONFIG },
    create: { id: 1, config: DEFAULT_NAVBAR_CONFIG },
  });

  return res.json({
    config: saved.config,
    updatedAt: saved.updatedAt,
  });
});

function getFirstSectionDelegate(res) {
  if (!prisma.firstSectionConfig) {
    res.status(503).json({
      error:
        "FirstSectionConfig model is not loaded in the running backend. Please restart the backend server.",
    });
    return null;
  }
  return prisma.firstSectionConfig;
}

/**
 * GET /api/admin/first-section
 * Returns the persisted first-section configuration for editing.
 */
router.get("/first-section", async (_req, res) => {
  const model = getFirstSectionDelegate(res);
  if (!model) return;

  try {
    const record = await model.findUnique({
      where: { id: 1 },
    });

    res.json({
      config: sanitizeFirstSectionConfig(
        record ? record.config : DEFAULT_FIRST_SECTION_CONFIG
      ),
      updatedAt: record?.updatedAt || null,
    });
  } catch (error) {
    console.error("Failed to load first-section config:", error);
    res.status(500).json({
      error: error.message || "Failed to load first-section configuration.",
    });
  }
});

/**
 * PUT /api/admin/first-section
 * Validates and persists first-section configuration changes to PostgreSQL.
 */
router.put("/first-section", async (req, res) => {
  const model = getFirstSectionDelegate(res);
  if (!model) return;

  const payload = req.body?.config ?? req.body;

  if (!payload || typeof payload !== "object") {
    return res
      .status(400)
      .json({ error: "Valid first-section config object is required." });
  }

  try {
    const sanitized = sanitizeFirstSectionConfig(payload);

    const saved = await model.upsert({
      where: { id: 1 },
      update: { config: sanitized },
      create: { id: 1, config: sanitized },
    });

    return res.json({
      config: saved.config,
      updatedAt: saved.updatedAt,
    });
  } catch (error) {
    console.error("Failed to save first-section config:", error);
    return res.status(500).json({
      error: error.message || "Failed to save first-section configuration.",
    });
  }
});

/**
 * POST /api/admin/first-section/reset
 * Resets the first-section configuration back to defaults.
 */
router.post("/first-section/reset", async (_req, res) => {
  const model = getFirstSectionDelegate(res);
  if (!model) return;

  try {
    const saved = await model.upsert({
      where: { id: 1 },
      update: { config: DEFAULT_FIRST_SECTION_CONFIG },
      create: { id: 1, config: DEFAULT_FIRST_SECTION_CONFIG },
    });

    return res.json({
      config: saved.config,
      updatedAt: saved.updatedAt,
    });
  } catch (error) {
    console.error("Failed to reset first-section config:", error);
    return res.status(500).json({
      error: error.message || "Failed to reset first-section configuration.",
    });
  }
});

/**
 * GET /api/admin/second-section
 * Returns the persisted second-section configuration for editing.
 */
router.get("/second-section", async (_req, res) => {
  try {
    const data = await readSecondSectionConfig();
    res.json(data);
  } catch (error) {
    console.error("Failed to load second-section config:", error);
    res.status(500).json({
      error: error.message || "Failed to load second-section configuration.",
    });
  }
});

/**
 * PUT /api/admin/second-section
 * Validates and persists second-section configuration changes to PostgreSQL.
 */
router.put("/second-section", async (req, res) => {
  const payload = req.body?.config ?? req.body;

  if (!payload || typeof payload !== "object") {
    return res
      .status(400)
      .json({ error: "Valid second-section config object is required." });
  }

  try {
    const saved = await writeSecondSectionConfig(payload);
    return res.json(saved);
  } catch (error) {
    console.error("Failed to save second-section config:", error);
    return res.status(500).json({
      error: error.message || "Failed to save second-section configuration.",
    });
  }
});

/**
 * POST /api/admin/second-section/reset
 * Resets the second-section configuration back to defaults.
 */
router.post("/second-section/reset", async (_req, res) => {
  try {
    const saved = await resetSecondSectionConfig();
    return res.json(saved);
  } catch (error) {
    console.error("Failed to reset second-section config:", error);
    return res.status(500).json({
      error: error.message || "Failed to reset second-section configuration.",
    });
  }
});

/**
 * GET /api/admin/third-section
 * Returns the persisted third-section configuration for editing.
 */
router.get("/third-section", async (_req, res) => {
  try {
    const data = await readThirdSectionConfig();
    res.json(data);
  } catch (error) {
    console.error("Failed to load third-section config:", error);
    res.status(500).json({
      error: error.message || "Failed to load third-section configuration.",
    });
  }
});

/**
 * PUT /api/admin/third-section
 * Validates and persists third-section configuration changes to PostgreSQL.
 */
router.put("/third-section", async (req, res) => {
  const payload = req.body?.config ?? req.body;

  if (!payload || typeof payload !== "object") {
    return res
      .status(400)
      .json({ error: "Valid third-section config object is required." });
  }

  try {
    const saved = await writeThirdSectionConfig(payload);
    return res.json(saved);
  } catch (error) {
    console.error("Failed to save third-section config:", error);
    return res.status(500).json({
      error: error.message || "Failed to save third-section configuration.",
    });
  }
});

/**
 * POST /api/admin/third-section/reset
 * Resets the third-section configuration back to defaults.
 */
router.post("/third-section/reset", async (_req, res) => {
  try {
    const saved = await resetThirdSectionConfig();
    return res.json(saved);
  } catch (error) {
    console.error("Failed to reset third-section config:", error);
    return res.status(500).json({
      error: error.message || "Failed to reset third-section configuration.",
    });
  }
});

/**
 * GET /api/admin/fourth-section
 * Returns the persisted fourth-section configuration for editing.
 */
router.get("/fourth-section", async (_req, res) => {
  try {
    const data = await readFourthSectionConfig();
    res.json(data);
  } catch (error) {
    console.error("Failed to load fourth-section config:", error);
    res.status(500).json({
      error: error.message || "Failed to load fourth-section configuration.",
    });
  }
});

/**
 * PUT /api/admin/fourth-section
 * Validates and persists fourth-section configuration changes to PostgreSQL.
 */
router.put("/fourth-section", async (req, res) => {
  const payload = req.body?.config ?? req.body;

  if (!payload || typeof payload !== "object") {
    return res
      .status(400)
      .json({ error: "Valid fourth-section config object is required." });
  }

  try {
    const saved = await writeFourthSectionConfig(payload);
    return res.json(saved);
  } catch (error) {
    console.error("Failed to save fourth-section config:", error);
    return res.status(500).json({
      error: error.message || "Failed to save fourth-section configuration.",
    });
  }
});

/**
 * POST /api/admin/fourth-section/reset
 * Resets the fourth-section configuration back to defaults.
 */
router.post("/fourth-section/reset", async (_req, res) => {
  try {
    const saved = await resetFourthSectionConfig();
    return res.json(saved);
  } catch (error) {
    console.error("Failed to reset fourth-section config:", error);
    return res.status(500).json({
      error: error.message || "Failed to reset fourth-section configuration.",
    });
  }
});

/**
 * GET /api/admin/services-page
 * Returns the persisted Services Page configuration for editing.
 */
router.get("/services-page", async (_req, res) => {
  try {
    const data = await readServicesPageConfig();
    res.json(data);
  } catch (error) {
    console.error("Failed to load services-page config:", error);
    res.status(500).json({
      error: error.message || "Failed to load services-page configuration.",
    });
  }
});

/**
 * PUT /api/admin/services-page
 * Validates and persists Services Page configuration changes to PostgreSQL.
 */
router.put("/services-page", async (req, res) => {
  const payload = req.body?.config ?? req.body;

  if (!payload || typeof payload !== "object") {
    return res
      .status(400)
      .json({ error: "Valid services-page config object is required." });
  }

  try {
    const saved = await writeServicesPageConfig(payload);
    return res.json(saved);
  } catch (error) {
    console.error("Failed to save services-page config:", error);
    return res.status(500).json({
      error: error.message || "Failed to save services-page configuration.",
    });
  }
});

/**
 * POST /api/admin/services-page/reset
 * Resets the Services Page configuration back to defaults.
 */
router.post("/services-page/reset", async (_req, res) => {
  try {
    const saved = await resetServicesPageConfig();
    return res.json(saved);
  } catch (error) {
    console.error("Failed to reset services-page config:", error);
    return res.status(500).json({
      error: error.message || "Failed to reset services-page configuration.",
    });
  }
});

/**
 * GET /api/admin/case-studies
 * Returns the persisted project case studies configuration for editing.
 */
router.get("/case-studies", async (_req, res) => {
  try {
    const data = await readCaseStudiesConfig();
    res.json(data);
  } catch (error) {
    console.error("Failed to load case-studies config:", error);
    res.status(500).json({
      error: error.message || "Failed to load case-studies configuration.",
    });
  }
});

/**
 * PUT /api/admin/case-studies
 * Validates and persists project case studies configuration changes to PostgreSQL.
 */
router.put("/case-studies", async (req, res) => {
  const payload = req.body?.config ?? req.body;

  if (!payload || typeof payload !== "object") {
    return res
      .status(400)
      .json({ error: "Valid case-studies config object is required." });
  }

  try {
    const saved = await writeCaseStudiesConfig(payload);
    return res.json(saved);
  } catch (error) {
    console.error("Failed to save case-studies config:", error);
    return res.status(500).json({
      error: error.message || "Failed to save case-studies configuration.",
    });
  }
});

/**
 * POST /api/admin/case-studies/reset
 * Resets the project case studies configuration back to defaults.
 */
router.post("/case-studies/reset", async (_req, res) => {
  try {
    const saved = await resetCaseStudiesConfig();
    return res.json(saved);
  } catch (error) {
    console.error("Failed to reset case-studies config:", error);
    return res.status(500).json({
      error: error.message || "Failed to reset case-studies configuration.",
    });
  }
});

/**
 * GET /api/admin/orders
 * Lists all client service orders ordered newest-first with pipeline stage counts.
 */
router.get("/orders", async (_req, res) => {
  try {
    const data = await listServiceOrders();
    return res.json(data);
  } catch (error) {
    console.error("Failed to load service orders:", error);
    return res.status(500).json({
      error: error.message || "Failed to load service orders.",
    });
  }
});

/**
 * PATCH /api/admin/orders/:id
 * Updates an order's pipeline status (NEW -> WORKING -> PAUSED -> COMPLETED) or admin notes.
 */
router.patch("/orders/:id", async (req, res) => {
  try {
    const order = await updateServiceOrder(req.params.id, req.body);
    return res.json({ order });
  } catch (error) {
    const status = error.status || 500;
    if (status >= 500) {
      console.error("Failed to update service order:", error);
    }
    return res.status(status).json({
      error: error.message || "Failed to update service order.",
    });
  }
});

/**
 * DELETE /api/admin/orders/:id
 * Deletes a service order record.
 */
router.delete("/orders/:id", async (req, res) => {
  try {
    const result = await deleteServiceOrder(req.params.id);
    return res.json(result);
  } catch (error) {
    const status = error.status || 500;
    if (status >= 500) {
      console.error("Failed to delete service order:", error);
    }
    return res.status(status).json({
      error: error.message || "Failed to delete service order.",
    });
  }
});

/**
 * GET /api/admin/order-page
 * Returns the persisted Order Service Page & form configuration for editing.
 */
router.get("/order-page", async (_req, res) => {
  try {
    const data = await readOrderPageConfig();
    res.json(data);
  } catch (error) {
    console.error("Failed to load order-page config:", error);
    res.status(500).json({
      error: error.message || "Failed to load order-page configuration.",
    });
  }
});

/**
 * PUT /api/admin/order-page
 * Validates and persists Order Service Page configuration changes to PostgreSQL.
 */
router.put("/order-page", async (req, res) => {
  const payload = req.body?.config ?? req.body;

  if (!payload || typeof payload !== "object") {
    return res
      .status(400)
      .json({ error: "Valid order-page config object is required." });
  }

  try {
    const saved = await writeOrderPageConfig(payload);
    return res.json(saved);
  } catch (error) {
    console.error("Failed to save order-page config:", error);
    return res.status(500).json({
      error: error.message || "Failed to save order-page configuration.",
    });
  }
});

/**
 * POST /api/admin/order-page/reset
 * Resets the Order Service Page configuration back to defaults.
 */
router.post("/order-page/reset", async (_req, res) => {
  try {
    const saved = await resetOrderPageConfig();
    return res.json(saved);
  } catch (error) {
    console.error("Failed to reset order-page config:", error);
    return res.status(500).json({
      error: error.message || "Failed to reset order-page configuration.",
    });
  }
});

/**
 * GET /api/admin/notifications
 * Returns email notification settings (excluding raw SMTP password).
 */
router.get("/notifications", async (_req, res) => {
  try {
    const settings = await readNotificationSettings();
    return res.json({ settings });
  } catch (error) {
    console.error("Failed to load notification settings:", error);
    return res.status(500).json({
      error: error.message || "Failed to load notification settings.",
    });
  }
});

/**
 * PUT /api/admin/notifications
 * Validates and persists the 3 notification email slots (1st Gmail compulsory) and SMTP settings.
 */
router.put("/notifications", async (req, res) => {
  const payload = req.body?.settings ?? req.body;

  if (!payload || typeof payload !== "object") {
    return res
      .status(400)
      .json({ error: "Valid notification settings object is required." });
  }

  try {
    const settings = await writeNotificationSettings(payload);
    return res.json({ settings });
  } catch (error) {
    const status = error.status || 500;
    if (status >= 500) {
      console.error("Failed to save notification settings:", error);
    }
    return res.status(status).json({
      error: error.message || "Failed to save notification settings.",
    });
  }
});

/**
 * POST /api/admin/notifications/test
 * Sends a test email to the configured notification recipients.
 */
router.post("/notifications/test", async (_req, res) => {
  try {
    const result = await sendTestNotificationEmail();
    return res.json(result);
  } catch (error) {
    const status = error.status || 500;
    if (status >= 500) {
      console.error("Failed to send test notification email:", error);
    }
    return res.status(status).json({
      error: error.message || "Failed to send test email.",
    });
  }
});

/**
 * GET /api/admin/footer
 * Returns the persisted Footer configuration for editing.
 */
router.get("/footer", async (_req, res) => {
  try {
    const data = await readFooterConfig();
    return res.json(data);
  } catch (error) {
    console.error("Failed to load footer config:", error);
    return res.status(500).json({
      error: error.message || "Failed to load footer configuration.",
    });
  }
});

/**
 * PUT /api/admin/footer
 * Validates and persists Footer configuration changes to PostgreSQL.
 */
router.put("/footer", async (req, res) => {
  const payload = req.body?.config ?? req.body;

  if (!payload || typeof payload !== "object") {
    return res
      .status(400)
      .json({ error: "Valid footer config object is required." });
  }

  try {
    const saved = await writeFooterConfig(payload);
    return res.json(saved);
  } catch (error) {
    console.error("Failed to save footer config:", error);
    return res.status(500).json({
      error: error.message || "Failed to save footer configuration.",
    });
  }
});

/**
 * POST /api/admin/footer/reset
 * Resets the Footer configuration back to defaults.
 */
router.post("/footer/reset", async (_req, res) => {
  try {
    const saved = await resetFooterConfig();
    return res.json(saved);
  } catch (error) {
    console.error("Failed to reset footer config:", error);
    return res.status(500).json({
      error: error.message || "Failed to reset footer configuration.",
    });
  }
});

module.exports = router;
