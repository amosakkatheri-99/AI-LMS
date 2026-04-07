import rateLimit from "express-rate-limit";
import env from "../config/env.js";

export const limiter = rateLimit({
  windowMs: (env.RATE_LIMIT_WINDOW || 15) * 60 * 1000, // 15 minutes default
  max: env.RATE_LIMIT_MAX || 500, // Increased to 500 to handle dashboard requests
  message: {
    success: false,
    message: "Too many requests, please try again later.",
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    // Skip rate limiting for health check and ALL dashboard routes
    const path = req.path;
    return (
      path === "/health" ||
      path === "/api/v1/health" ||
      path.startsWith("/api/v1/dashboard") || // Skip all dashboard routes
      path.includes("/dashboard")
    );
  },
});

// Stricter limiter for auth routes
export const authLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // Limit each IP to 10 requests per hour
  message: {
    success: false,
    message: "Too many login attempts, please try again later.",
  },
  skipSuccessfulRequests: true, // Don't count successful requests
});

// Very strict limiter for password reset
export const passwordResetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // Limit each IP to 3 requests per hour
  message: {
    success: false,
    message: "Too many password reset attempts, please try again later.",
  },
});

// Less strict limiter for user profile (auth/me)
export const userProfileLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30, // Allow 30 requests per minute
  message: {
    success: false,
    message: "Too many requests, please try again later.",
  },
});
