const jwt = require("jsonwebtoken");
const { prisma } = require("../lib/prisma");

const COOKIE_NAME = "triga_admin_token";

/**
 * Reads JWT_SECRET from environment, failing explicitly if missing.
 * @returns {string}
 */
function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET environment variable is not configured.");
  }
  return secret;
}

/**
 * Extracts the admin JWT from HTTP-only cookie or Authorization Bearer header.
 * @param {import("express").Request} req
 * @returns {string | null}
 */
function extractToken(req) {
  if (req.cookies && req.cookies[COOKIE_NAME]) {
    return req.cookies[COOKIE_NAME];
  }
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }
  return null;
}

/**
 * Express middleware that ensures the request is authenticated as a valid Admin.
 */
async function requireAdmin(req, res, next) {
  const token = extractToken(req);

  if (!token) {
    return res.status(401).json({ error: "Authentication required." });
  }

  try {
    const payload = jwt.verify(token, getJwtSecret());
    const adminId = Number(payload.sub);

    if (!adminId || payload.role !== "admin") {
      return res.status(401).json({ error: "Invalid authentication token." });
    }

    const admin = await prisma.admin.findUnique({
      where: { id: adminId },
      select: {
        id: true,
        email: true,
        name: true,
        createdAt: true,
      },
    });

    if (!admin || admin.email !== payload.email) {
      return res.status(401).json({ error: "Admin session is no longer valid." });
    }

    req.admin = admin;
    return next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired session." });
  }
}

module.exports = {
  COOKIE_NAME,
  getJwtSecret,
  requireAdmin,
};
