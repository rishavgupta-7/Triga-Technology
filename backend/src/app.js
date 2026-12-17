const fs = require("fs");
const path = require("path");
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const healthRoutes = require("./routes/health.routes");
const authRoutes = require("./routes/auth.routes");
const adminRoutes = require("./routes/admin.routes");
const navbarRoutes = require("./routes/navbar.routes");
const firstSectionRoutes = require("./routes/firstSection.routes");
const secondSectionRoutes = require("./routes/secondSection.routes");
const thirdSectionRoutes = require("./routes/thirdSection.routes");
const fourthSectionRoutes = require("./routes/fourthSection.routes");
const servicesPageRoutes = require("./routes/servicesPage.routes");
const caseStudiesRoutes = require("./routes/caseStudies.routes");
const ordersRoutes = require("./routes/orders.routes");
const orderPageRoutes = require("./routes/orderPage.routes");
const footerRoutes = require("./routes/footer.routes");
const userRoutes = require("./routes/user.routes");
const { requireAdmin } = require("./middleware/auth.middleware");

const app = express();

// Trust Render / reverse-proxy X-Forwarded-* headers for secure cookies & protocol detection.
app.set("trust proxy", 1);

const DEFAULT_ALLOWED_ORIGINS = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:5000",
  "http://127.0.0.1:5000",
  "https://triga-technology.onrender.com",
];

function normalizeOrigin(origin) {
  return String(origin || "")
    .trim()
    .replace(/\/+$/, "");
}

function buildAllowedOrigins() {
  const configured = (process.env.CORS_ORIGIN || "")
    .split(",")
    .map(normalizeOrigin)
    .filter(Boolean);

  if (configured.includes("*")) {
    return { allowAll: true, origins: new Set() };
  }

  const origins = new Set(DEFAULT_ALLOWED_ORIGINS);
  configured.forEach((origin) => origins.add(origin));

  if (process.env.RENDER_EXTERNAL_URL) {
    const renderOrigin = normalizeOrigin(process.env.RENDER_EXTERNAL_URL);
    if (renderOrigin) origins.add(renderOrigin);
  }

  return { allowAll: false, origins };
}

const allowedOriginConfig = buildAllowedOrigins();

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOriginConfig.allowAll) {
        return callback(null, true);
      }

      const normalized = normalizeOrigin(origin);
      if (allowedOriginConfig.origins.has(normalized)) {
        return callback(null, true);
      }

      const corsError = new Error(`Origin ${origin} is not allowed by CORS`);
      corsError.status = 403;
      return callback(corsError);
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "15mb" }));
app.use(cookieParser());

const frontendDistDir = path.resolve(__dirname, "../../frontend/dist");
const frontendIndexPath = path.join(frontendDistDir, "index.html");
const shouldServeFrontend =
  process.env.SERVE_FRONTEND !== "false" && fs.existsSync(frontendIndexPath);

app.get("/api", (_req, res) => {
  res.json({
    name: "Triga Technology API",
    status: "running",
    health: "/api/health",
  });
});

if (!shouldServeFrontend) {
  app.get("/", (_req, res) => {
    res.json({
      name: "Triga Technology API",
      status: "running",
      health: "/api/health",
    });
  });
}

app.use("/api/health", healthRoutes);
app.use("/api/navbar", navbarRoutes);
app.use("/api/first-section", firstSectionRoutes);
app.use("/api/second-section", secondSectionRoutes);
app.use("/api/third-section", thirdSectionRoutes);
app.use("/api/fourth-section", fourthSectionRoutes);
app.use("/api/services-page", servicesPageRoutes);
app.use("/api/case-studies", caseStudiesRoutes);
app.use("/api/orders", ordersRoutes);
app.use("/api/order-page", orderPageRoutes);
app.use("/api/footer", footerRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/users", requireAdmin, userRoutes);

app.use("/api", (req, res) => {
  res.status(404).json({
    error: `Route ${req.method} ${req.originalUrl} not found`,
  });
});

if (shouldServeFrontend) {
  app.use(
    express.static(frontendDistDir, {
      index: false,
      setHeaders(res, filePath) {
        if (filePath.endsWith(".html")) {
          res.setHeader("Cache-Control", "no-cache");
        } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
          res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        }
      },
    })
  );

  // SPA fallback for client routes (/ , /services, /order-service, /projects/:slug, /sah).
  app.use((req, res, next) => {
    if (req.method !== "GET" && req.method !== "HEAD") {
      return next();
    }
    if (req.path.startsWith("/assets/")) {
      return res.status(404).send("Asset not found");
    }
    res.setHeader("Cache-Control", "no-cache");
    return res.sendFile(frontendIndexPath);
  });
}

app.use((req, res) => {
  res.status(404).json({
    error: `Route ${req.method} ${req.originalUrl} not found`,
  });
});

app.use((err, _req, res, _next) => {
  if (err && err.code === "P2002") {
    return res.status(409).json({
      error: "A record with that unique value already exists.",
    });
  }

  console.error("Unhandled server error:", err);
  const status = err.status || err.statusCode || 500;
  return res.status(status).json({
    error: err.message || "Internal server error",
  });
});

module.exports = app;
