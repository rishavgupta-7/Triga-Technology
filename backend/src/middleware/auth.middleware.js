const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const { prisma } = require("../lib/prisma");

const COOKIE_NAME = "triga_admin_token";

/**
 * Derives a short non-reversible version tag from the stored password hash so
 * changing ADMIN_PASSWORD invalidates previously issued admin JWT sessions.
 * @param {string} passwordHash
 * @returns {string}
 */
function getPasswordVersion(passwordHash) {
  return crypto
    .createHash("sha256")
    .update(String(passwordHash || ""))
    .digest("hex")
    .slice(0, 16);
}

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
        passwordHash: true,
        createdAt: true,
      },
    });

    if (
      !admin ||
      admin.email !== payload.email ||
      payload.pwdv !== getPasswordVersion(admin.passwordHash)
    ) {
      return res.status(401).json({ error: "Admin session is no longer valid." });
    }

    req.admin = {
      id: admin.id,
      email: admin.email,
      name: admin.name,
      createdAt: admin.createdAt,
    };
    return next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired session." });
  }
}

module.exports = {
  COOKIE_NAME,
  getJwtSecret,
  getPasswordVersion,
  requireAdmin,
};
