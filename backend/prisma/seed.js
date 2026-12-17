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

async function main() {
  const existingAdminCount = SEED_IF_EMPTY ? await prisma.admin.count() : 0;

  if (!SEED_IF_EMPTY || existingAdminCount === 0) {
    if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
      if (SEED_IF_EMPTY) {
        console.warn(
          "ADMIN_EMAIL or ADMIN_PASSWORD environment variable is not set; skipping initial admin creation."
        );
      } else {
        throw new Error(
          "ADMIN_EMAIL and ADMIN_PASSWORD environment variables are required to seed the admin account."
        );
      }
    } else {
      const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);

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

      console.log("Seeded admin:", admin);
    }
  } else {
    console.log("Admin already exists; skipping admin reset (--if-empty).");
  }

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
