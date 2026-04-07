import app from "./app.js";
import connectDB from "./config/db.js";
import env from "./config/env.js";
import logger from "./config/logger.js";
import http from "http";

// Handle uncaught exceptions
process.on("uncaughtException", (err) => {
  logger.error("UNCAUGHT EXCEPTION! 💥 Shutting down...");
  logger.error(err.name, err.message);
  logger.error(err.stack);
  process.exit(1);
});

// Connect to database
const startServer = async () => {
  try {
    await connectDB();

    const server = http.createServer(app);

    // WebSocket will be added later when needed
    // initializeAIWebSocket(server);

    server.listen(env.PORT, () => {
      logger.info(
        `✅ Server running in ${env.NODE_ENV} mode on port ${env.PORT}`
      );
      logger.info(`📚 Frontend URL: ${env.FRONTEND_URL || "Not configured"}`);
      logger.info(
        `🤖 AI Service URL: ${env.AI_SERVICE_URL || "http://localhost:5001"}`
      );
      logger.info(`💡 WebSocket: Not enabled (add later if needed)`);
    });

    // Handle unhandled promise rejections
    process.on("unhandledRejection", (err) => {
      logger.error("UNHANDLED REJECTION! 💥 Shutting down...");
      logger.error(err.name, err.message);
      logger.error(err.stack);
      server.close(() => {
        process.exit(1);
      });
    });

    // Graceful shutdown
    process.on("SIGTERM", () => {
      logger.info("👋 SIGTERM received. Shutting down gracefully...");
      server.close(() => {
        logger.info("💤 Process terminated!");
      });
    });

    process.on("SIGINT", () => {
      logger.info("👋 SIGINT received. Shutting down gracefully...");
      server.close(() => {
        logger.info("💤 Process terminated!");
        process.exit(0);
      });
    });
  } catch (error) {
    logger.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();
