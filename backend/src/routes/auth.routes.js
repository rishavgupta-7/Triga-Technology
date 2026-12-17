const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { prisma } = require("../lib/prisma");
const {
  COOKIE_NAME,
  getJwtSecret,
  getPasswordVersion,
  requireAdmin,
} = require("../middleware/auth.middleware");

const router = express.Router();

// Precomputed dummy hash so non-existent emails still incur bcrypt work.
const DUMMY_HASH =
  "$2b$12$C6UzMDM.H6dfI/f/IKcEe.6R9X1wQ6H4S5xY2zD4K3Q1wP7z3w8y2";

function isSecureRequest(req) {
  const forwardedProto = String(req.headers["x-forwarded-proto"] || "")
    .split(",")[0]
    .trim()
    .toLowerCase();
  return Boolean(req.secure || forwardedProto === "https");
}

function getCookieOptions(req, includeMaxAge = true) {
  const sameSiteEnv = (process.env.COOKIE_SAME_SITE || "lax")
    .trim()
    .toLowerCase();
  const sameSite = ["lax", "strict", "none"].includes(sameSiteEnv)
    ? sameSiteEnv
    : "lax";

  let secure;
  if (process.env.COOKIE_SECURE === "true") {
    secure = true;
  } else if (process.env.COOKIE_SECURE === "false") {
    secure = sameSite === "none";
  } else {
    secure = sameSite === "none" ? true : isSecureRequest(req);
  }

  const options = {
    httpOnly: true,
    sameSite,
    secure,
    path: "/",
  };

  if (includeMaxAge) {
    options.maxAge = 7 * 24 * 60 * 60 * 1000;
  }

  return options;
}

/**
 * POST /api/auth/login
 * Authenticates the admin account via email + password and sets an HTTP-only JWT cookie.
 */
router.post("/login", async (req, res) => {
  const { email, password } = req.body ?? {};

  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    return res
      .status(400)
      .json({ error: "Both email and password are required." });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const admin = await prisma.admin.findUnique({
    where: { email: normalizedEmail },
  });

  const passwordValid = await bcrypt.compare(
    password,
    admin ? admin.passwordHash : DUMMY_HASH
  );

  if (!admin || !passwordValid) {
    return res.status(401).json({ error: "Invalid email or password." });
  }

  const token = jwt.sign(
    {
      sub: admin.id,
      email: admin.email,
      role: "admin",
      pwdv: getPasswordVersion(admin.passwordHash),
    },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );

  res.cookie(COOKIE_NAME, token, getCookieOptions(req, true));

  return res.status(200).json({
    admin: {
      id: admin.id,
      email: admin.email,
      name: admin.name,
    },
  });
});

/**
 * POST /api/auth/logout
 * Clears the admin session cookie.
 */
router.post("/logout", (req, res) => {
  res.clearCookie(COOKIE_NAME, getCookieOptions(req, false));
  return res.status(200).json({ ok: true });
});

/**
 * GET /api/auth/me
 * Returns the currently authenticated admin profile.
 */
router.get("/me", requireAdmin, (req, res) => {
  return res.status(200).json({ admin: req.admin });
});

module.exports = router;
