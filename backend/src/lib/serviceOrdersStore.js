const { prisma, pool } = require("./prisma");

const VALID_ORDER_STATUSES = ["NEW", "WORKING", "PAUSED", "COMPLETED"];

const SERVICE_TITLE_MAP = {
  ecommerce: "Ecommerce Website",
  "mobile-app": "Mobile App",
  restaurant: "Restaurant Website",
  "custom-website": "Custom Website",
  portfolio: "Portfolio Website",
};

let tableReady = false;
let ensureTablePromise = null;

function isMissingTableError(error) {
  const code = error?.code || error?.cause?.code;
  const msg = String(error?.message || "");
  return code === "P2021" || code === "42P01" || /does not exist/i.test(msg);
}

function asString(value, fallback = "") {
  return typeof value === "string" ? value.trim() : fallback;
}

function normalizeStatus(status) {
  const upper = asString(status, "").toUpperCase();
  return VALID_ORDER_STATUSES.includes(upper) ? upper : null;
}

async function ensureServiceOrderTable() {
  if (tableReady) return;
  if (!ensureTablePromise) {
    ensureTablePromise = (async () => {
      const client = await pool.connect();
      try {
        await client.query("SELECT pg_advisory_lock(770707)");
        try {
          await client.query(`
            CREATE TABLE IF NOT EXISTS "ServiceOrder" (
              "id" SERIAL NOT NULL,
              "fullName" TEXT NOT NULL,
              "email" TEXT NOT NULL,
              "phone" TEXT NOT NULL DEFAULT '',
              "serviceId" TEXT NOT NULL,
              "serviceTitle" TEXT NOT NULL DEFAULT '',
              "budget" TEXT NOT NULL,
              "timeline" TEXT NOT NULL,
              "brief" TEXT NOT NULL,
              "status" TEXT NOT NULL DEFAULT 'NEW',
              "adminNotes" TEXT NOT NULL DEFAULT '',
              "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
              "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
              CONSTRAINT "ServiceOrder_pkey" PRIMARY KEY ("id")
            )
          `);
          tableReady = true;
        } finally {
          await client.query("SELECT pg_advisory_unlock(770707)").catch(() => {});
        }
      } catch (error) {
        if (error?.code === "23505" || error?.code === "42P07") {
          tableReady = true;
          return;
        }
        throw error;
      } finally {
        client.release();
        ensureTablePromise = null;
      }
    })();
  }
  await ensureTablePromise;
}

function validateNewOrderInput(input) {
  const raw = input && typeof input === "object" ? input : {};
  const fullName = asString(raw.fullName, "");
  const email = asString(raw.email, "");
  const phone = asString(raw.phone, "");
  const serviceId = asString(raw.serviceId, "custom-website") || "custom-website";
  const serviceTitle =
    asString(raw.serviceTitle, "") ||
    SERVICE_TITLE_MAP[serviceId] ||
    serviceId;
  const budget = asString(raw.budget, "Not specified") || "Not specified";
  const timeline = asString(raw.timeline, "Not specified") || "Not specified";
  const brief = asString(raw.brief, "");

  if (!fullName || fullName.length < 2) {
    const err = new Error("Full name is required.");
    err.status = 400;
    throw err;
  }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    const err = new Error("A valid email address is required.");
    err.status = 400;
    throw err;
  }

  if (!brief || brief.length < 3) {
    const err = new Error("Please provide a short project brief.");
    err.status = 400;
    throw err;
  }

  if (raw.agreed === false) {
    const err = new Error("You must agree to the terms and privacy guidelines.");
    err.status = 400;
    throw err;
  }

  return {
    fullName: fullName.slice(0, 120),
    email: email.slice(0, 160),
    phone: phone.slice(0, 60),
    serviceId: serviceId.slice(0, 80),
    serviceTitle: serviceTitle.slice(0, 120),
    budget: budget.slice(0, 80),
    timeline: timeline.slice(0, 80),
    brief: brief.slice(0, 4000),
    status: "NEW",
    adminNotes: "",
  };
}

async function createServiceOrder(rawInput) {
  const data = validateNewOrderInput(rawInput);

  if (prisma.serviceOrder) {
    try {
      const created = await prisma.serviceOrder.create({ data });
      tableReady = true;
      return created;
    } catch (error) {
      if (!isMissingTableError(error)) throw error;
    }
  }

  await ensureServiceOrderTable();
  const result = await pool.query(
    `INSERT INTO "ServiceOrder"
      ("fullName", "email", "phone", "serviceId", "serviceTitle", "budget", "timeline", "brief", "status", "adminNotes", "createdAt", "updatedAt")
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'NEW', '', NOW(), NOW())
     RETURNING *`,
    [
      data.fullName,
      data.email,
      data.phone,
      data.serviceId,
      data.serviceTitle,
      data.budget,
      data.timeline,
      data.brief,
    ]
  );
  return result.rows[0];
}

function computeStatusCounts(orders) {
  const counts = {
    NEW: 0,
    WORKING: 0,
    PAUSED: 0,
    COMPLETED: 0,
    total: orders.length,
  };
  for (const order of orders) {
    if (Object.prototype.hasOwnProperty.call(counts, order.status)) {
      counts[order.status] += 1;
    }
  }
  return counts;
}

async function listServiceOrders() {
  let orders;

  if (prisma.serviceOrder) {
    try {
      orders = await prisma.serviceOrder.findMany({
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      });
      tableReady = true;
    } catch (error) {
      if (!isMissingTableError(error)) throw error;
    }
  }

  if (!orders) {
    await ensureServiceOrderTable();
    const result = await pool.query(
      'SELECT * FROM "ServiceOrder" ORDER BY "createdAt" DESC, "id" DESC'
    );
    orders = result.rows;
  }

  return {
    orders,
    counts: computeStatusCounts(orders),
  };
}

async function updateServiceOrder(idInput, patchInput) {
  const id = Number(idInput);
  if (!Number.isInteger(id) || id <= 0) {
    const err = new Error("Valid order ID is required.");
    err.status = 400;
    throw err;
  }

  const raw = patchInput && typeof patchInput === "object" ? patchInput : {};
  const updates = {};

  if (raw.status !== undefined) {
    const normalized = normalizeStatus(raw.status);
    if (!normalized) {
      const err = new Error(
        `Invalid order status. Allowed: ${VALID_ORDER_STATUSES.join(", ")}`
      );
      err.status = 400;
      throw err;
    }
    updates.status = normalized;
  }

  if (raw.adminNotes !== undefined) {
    updates.adminNotes = asString(raw.adminNotes, "").slice(0, 2000);
  }

  if (Object.keys(updates).length === 0) {
    const err = new Error("No valid fields provided to update.");
    err.status = 400;
    throw err;
  }

  if (prisma.serviceOrder) {
    try {
      const updated = await prisma.serviceOrder.update({
        where: { id },
        data: updates,
      });
      tableReady = true;
      return updated;
    } catch (error) {
      if (error?.code === "P2025") {
        const notFound = new Error("Order not found.");
        notFound.status = 404;
        throw notFound;
      }
      if (!isMissingTableError(error)) throw error;
    }
  }

  await ensureServiceOrderTable();
  const setClauses = [];
  const params = [];
  if (updates.status !== undefined) {
    params.push(updates.status);
    setClauses.push(`"status" = $${params.length}`);
  }
  if (updates.adminNotes !== undefined) {
    params.push(updates.adminNotes);
    setClauses.push(`"adminNotes" = $${params.length}`);
  }
  params.push(id);
  const result = await pool.query(
    `UPDATE "ServiceOrder"
     SET ${setClauses.join(", ")}, "updatedAt" = NOW()
     WHERE "id" = $${params.length}
     RETURNING *`,
    params
  );

  if (result.rows.length === 0) {
    const notFound = new Error("Order not found.");
    notFound.status = 404;
    throw notFound;
  }
  return result.rows[0];
}

async function deleteServiceOrder(idInput) {
  const id = Number(idInput);
  if (!Number.isInteger(id) || id <= 0) {
    const err = new Error("Valid order ID is required.");
    err.status = 400;
    throw err;
  }

  if (prisma.serviceOrder) {
    try {
      await prisma.serviceOrder.delete({ where: { id } });
      tableReady = true;
      return { deleted: true, id };
    } catch (error) {
      if (error?.code === "P2025") {
        const notFound = new Error("Order not found.");
        notFound.status = 404;
        throw notFound;
      }
      if (!isMissingTableError(error)) throw error;
    }
  }

  await ensureServiceOrderTable();
  const result = await pool.query(
    'DELETE FROM "ServiceOrder" WHERE "id" = $1 RETURNING "id"',
    [id]
  );
  if (result.rows.length === 0) {
    const notFound = new Error("Order not found.");
    notFound.status = 404;
    throw notFound;
  }
  return { deleted: true, id };
}

module.exports = {
  VALID_ORDER_STATUSES,
  createServiceOrder,
  listServiceOrders,
  updateServiceOrder,
  deleteServiceOrder,
};
