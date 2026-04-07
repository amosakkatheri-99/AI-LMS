import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import routes from "./routes/index.js";
import {
  limiter,
  userProfileLimiter,
} from "./middlewares/rateLimit.middleware.js";
import { errorMiddleware } from "./middlewares/error.middleware.js";
import env from "./config/env.js";
import logger from "./config/logger.js";

const app = express();

// Security middleware
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

// Compression
app.use(compression());

// Simple request logging
app.use((err, req, res, next) => {
  console.error(err.stack);
  if (env.NODE_ENV === "development") {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  }
  next();
});

// CORS - UPDATED TO ALLOW BOTH PORTS 3000 AND 5173
const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps, curl requests)
    if (!origin) return callback(null, true);

    // List of allowed origins
    const allowedOrigins = [
      "http://localhost:3000",
      "http://localhost:5173",
      "http://127.0.0.1:3000",
      "http://127.0.0.1:5173",
    ];

    // Also check if FRONTEND_URL is set and add it
    if (env.FRONTEND_URL && !allowedOrigins.includes(env.FRONTEND_URL)) {
      allowedOrigins.push(env.FRONTEND_URL);
    }

    // In development, allow all localhost ports (optional but convenient)
    if (
      env.NODE_ENV === "development" &&
      origin &&
      origin.startsWith("http://localhost:")
    ) {
      return callback(null, true);
    }

    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      console.log("CORS blocked origin:", origin);
      callback(new Error("Not allowed by CORS"));
    }
  },
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  credentials: true,
  optionsSuccessStatus: 200,
};
app.use(cors(corsOptions));

// Body parsing
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Rate limiting
// Rate limiting
app.use(limiter);

// Apply less strict limiter for auth/me
app.use("/api/v1/auth/me", userProfileLimiter);

// Health check endpoint (must be before API routes)
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is running",
    timestamp: new Date().toISOString(),
    environment: env.NODE_ENV,
  });
});

// API routes
app.use("/api/v1", routes);

// 404 handler for undefined routes - FIXED VERSION
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Cannot ${req.method} ${req.originalUrl}`,
    timestamp: new Date().toISOString(),
  });
});

// Error handling middleware
app.use(errorMiddleware);

export default app;
