const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { prisma } = require("../lib/prisma");
const {
  COOKIE_NAME,
  getJwtSecret,
  requireAdmin,
} = require("../middleware/auth.middleware");

const router = express.Router();

// Precomputed dummy hash so non-existent emails still incur bcrypt work.
const DUMMY_HASH =
  "$2b$12$C6UzMDM.H6dfI/f/IKcEe.6R9X1wQ6H4S5xY2zD4K3Q1wP7z3w8y2";

function getCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  };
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
    { sub: admin.id, email: admin.email, role: "admin" },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );

  res.cookie(COOKIE_NAME, token, getCookieOptions());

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
router.post("/logout", (_req, res) => {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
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
