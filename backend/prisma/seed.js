require("dotenv/config");

const bcrypt = require("bcryptjs");
const { prisma, disconnectPrisma } = require("../src/lib/prisma");
const { DEFAULT_NAVBAR_CONFIG } = require("../src/constants/defaultNavbar");
const { DEFAULT_FIRST_SECTION_CONFIG } = require("../src/constants/defaultFirstSection");
const { DEFAULT_SECOND_SECTION_CONFIG } = require("../src/constants/defaultSecondSection");
const { DEFAULT_THIRD_SECTION_CONFIG } = require("../src/constants/defaultThirdSection");
const { DEFAULT_FOURTH_SECTION_CONFIG } = require("../src/constants/defaultFourthSection");
const { DEFAULT_SERVICES_PAGE_CONFIG } = require("../src/constants/defaultServicesPage");
const { DEFAULT_CASE_STUDIES_CONFIG } = require("../src/constants/defaultCaseStudies");
const { DEFAULT_ORDER_PAGE_CONFIG } = require("../src/constants/defaultOrderPage");
const { DEFAULT_FOOTER_CONFIG } = require("../src/constants/defaultFooter");

const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "";
const ADMIN_NAME = (process.env.ADMIN_NAME || "Admin").trim() || "Admin";
const SEED_IF_EMPTY = process.argv.includes("--if-empty");

async function syncAdminFromEnv() {
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    if (SEED_IF_EMPTY) {
      const existingAdminCount = await prisma.admin.count();
      if (existingAdminCount > 0) {
        console.warn(
          "ADMIN_EMAIL or ADMIN_PASSWORD environment variable is not set; keeping existing admin account."
        );
      } else {
        console.warn(
          "ADMIN_EMAIL or ADMIN_PASSWORD environment variable is not set; skipping initial admin creation."
        );
      }
      return;
    }

    throw new Error(
      "ADMIN_EMAIL and ADMIN_PASSWORD environment variables are required to seed the admin account."
    );
  }

  const existingAdmins = await prisma.admin.findMany({
    orderBy: { id: "asc" },
  });

  const matchingAdmin = existingAdmins.find(
    (admin) => admin.email === ADMIN_EMAIL
  );
  const passwordMatches = matchingAdmin
    ? await bcrypt.compare(ADMIN_PASSWORD, matchingAdmin.passwordHash)
    : false;

  if (
    existingAdmins.length === 1 &&
    matchingAdmin &&
    passwordMatches &&
    (matchingAdmin.name || "") === ADMIN_NAME
  ) {
    console.log("Admin account already matches environment variables.");
    return;
  }

  const passwordHash = passwordMatches
    ? matchingAdmin.passwordHash
    : await bcrypt.hash(ADMIN_PASSWORD, 12);

  // Ensure only this exact admin email exists in the Admin table.
  await prisma.admin.deleteMany({
    where: {
      email: { not: ADMIN_EMAIL },
    },
  });

  const admin = await prisma.admin.upsert({
    where: { email: ADMIN_EMAIL },
    update: {
      passwordHash,
      name: ADMIN_NAME,
    },
    create: {
      email: ADMIN_EMAIL,
      passwordHash,
      name: ADMIN_NAME,
    },
    select: {
      id: true,
      email: true,
      name: true,
      updatedAt: true,
    },
  });

  console.log("Synced admin from environment:", admin);
}

async function main() {
  await syncAdminFromEnv();

  await prisma.navbarConfig.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      config: DEFAULT_NAVBAR_CONFIG,
    },
  });

  console.log("Ensured default navbar config exists.");

  await prisma.firstSectionConfig.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      config: DEFAULT_FIRST_SECTION_CONFIG,
    },
  });

  console.log("Ensured default first section config exists.");

  await prisma.secondSectionConfig.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      config: DEFAULT_SECOND_SECTION_CONFIG,
    },
  });

  console.log("Ensured default second section config exists.");

  await prisma.thirdSectionConfig.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      config: DEFAULT_THIRD_SECTION_CONFIG,
    },
  });

  console.log("Ensured default third section config exists.");

  await prisma.fourthSectionConfig.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      config: DEFAULT_FOURTH_SECTION_CONFIG,
    },
  });

  console.log("Ensured default fourth section config exists.");

  await prisma.servicesPageConfig.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      config: DEFAULT_SERVICES_PAGE_CONFIG,
    },
  });

  console.log("Ensured default services page config exists.");

  await prisma.caseStudiesConfig.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      config: DEFAULT_CASE_STUDIES_CONFIG,
    },
  });

  console.log("Ensured default case studies config exists.");

  await prisma.orderPageConfig.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      config: DEFAULT_ORDER_PAGE_CONFIG,
    },
  });

  console.log("Ensured default order page config exists.");

  await prisma.footerConfig.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      config: DEFAULT_FOOTER_CONFIG,
    },
  });

  console.log("Ensured default footer config exists.");
}

main()
  .catch((error) => {
    console.error("Failed to seed admin:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectPrisma();
  });
