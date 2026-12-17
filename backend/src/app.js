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

const corsOrigin = process.env.CORS_ORIGIN || "http://localhost:5173";

app.use(
  cors({
    origin: corsOrigin.split(",").map((origin) => origin.trim()),
    credentials: true,
  })
);
app.use(express.json({ limit: "15mb" }));
app.use(cookieParser());

app.get("/", (_req, res) => {
  res.json({
    name: "Triga Technology API",
    status: "running",
    health: "/api/health",
  });
});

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
