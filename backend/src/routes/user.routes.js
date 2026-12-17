const express = require("express");
const { prisma } = require("../lib/prisma");

const router = express.Router();

/**
 * GET /api/users
 * Lists all users ordered by newest first.
 */
router.get("/", async (_req, res) => {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
  });
  res.json({ users });
});

/**
 * POST /api/users
 * Creates a new user record.
 */
router.post("/", async (req, res) => {
  const { email, name } = req.body ?? {};

  if (!email || typeof email !== "string") {
    return res.status(400).json({ error: "A valid email string is required." });
  }

  const user = await prisma.user.create({
    data: {
      email: email.trim().toLowerCase(),
      name: typeof name === "string" ? name.trim() || null : null,
    },
  });

  return res.status(201).json({ user });
});

module.exports = router;
