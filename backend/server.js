require("dotenv/config");

const app = require("./src/app");
const { disconnectPrisma } = require("./src/lib/prisma");

const PORT = Number(process.env.PORT) || 5000;
const HOST = process.env.HOST || "0.0.0.0";

const server = app.listen(PORT, HOST, () => {
  const publicUrl =
    process.env.RENDER_EXTERNAL_URL || `http://localhost:${PORT}`;
  console.log(`Server listening on ${publicUrl} (port ${PORT})`);
});

/**
 * Closes HTTP connections and database pools cleanly on termination signals.
 * @param {string} signal
 */
async function shutdown(signal) {
  console.log(`Received ${signal}. Shutting down gracefully...`);
  server.close(async () => {
    try {
      await disconnectPrisma();
      process.exit(0);
    } catch (error) {
      console.error("Error during shutdown:", error);
      process.exit(1);
    }
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
