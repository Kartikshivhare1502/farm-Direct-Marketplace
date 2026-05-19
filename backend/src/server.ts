import app from "./app.js";
import config from "./config/config.js";
import { connectDatabase } from "./config/database.js";
import logger from "./utils/logger.js";
import { ensureUploadDirectories } from "./utils/ensureDirectories.js";

const startServer = async () => {
  try {
    // Log application startup
    logger.info("Starting FarmDirect API", {
      environment: config.nodeEnv,
      port: config.port,
      nodeVersion: process.version,
    });

    // Ensure upload directories exist
    ensureUploadDirectories();

    // Connect to database
    await connectDatabase();

    // Start server
    app.listen(config.port, () => {
      logger.info("Server is ready to accept connections", {
        port: config.port,
        environment: config.nodeEnv,
        url: `http://localhost:${config.port}`,
      });
    });
  } catch (error) {
    logger.error("Failed to start server", {
      error: error instanceof Error ? error.message : "Unknown error",
      stack: error instanceof Error ? error.stack : undefined,
    });
    process.exit(1);
  }
};

startServer();
