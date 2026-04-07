import express from "express";
import axios from "axios";
import multer from "multer";
import FormData from "form-data";
import logger from "../../config/logger.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";

const router = express.Router();
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || "http://localhost:5001";

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

// ============= PROXY ROUTES TO PYTHON AI SERVICE =============

// Health check for AI service
router.get("/health", async (req, res) => {
  try {
    const response = await axios.get(`${AI_SERVICE_URL}/health`, {
      timeout: 3000,
    });
    res.json({
      success: true,
      ai_service: response.data,
      backend: "healthy",
    });
  } catch (error) {
    logger.error("AI Service health check failed:", error.message);
    res.status(503).json({
      success: false,
      message: "AI Service is currently unavailable",
      error: error.message,
    });
  }
});

// Proxy: Analyze assignment with file upload
router.post(
  "/analyze-assignment",
  authMiddleware, // Changed from authenticateJWT to authMiddleware
  upload.single("file"),
  async (req, res) => {
    try {
      logger.info(`Analyzing assignment for user: ${req.user.id}`);

      const formData = new FormData();

      // Add file if present
      if (req.file) {
        formData.append("file", req.file.buffer, {
          filename: req.file.originalname,
          contentType: req.file.mimetype,
        });
      }

      // Add all form fields
      Object.keys(req.body).forEach((key) => {
        formData.append(key, req.body[key]);
      });

      // Add user info
      formData.append("userId", req.user.id);
      formData.append("userEmail", req.user.email || "");

      const response = await axios.post(
        `${AI_SERVICE_URL}/api/ai/analyze-assignment`,
        formData,
        {
          headers: {
            ...formData.getHeaders(),
            "X-User-ID": req.user.id,
          },
          timeout: 60000, // 60 seconds timeout
        }
      );

      logger.info(`Assignment analysis completed for user: ${req.user.id}`);
      res.json({
        success: true,
        data: response.data,
      });
    } catch (error) {
      logger.error("Error in analyze-assignment proxy:", error.message);

      if (error.response) {
        res.status(error.response.status).json({
          success: false,
          message: error.response.data.error || "AI service error",
          details: error.response.data,
        });
      } else {
        res.status(500).json({
          success: false,
          message: "Failed to analyze assignment",
          error: error.message,
        });
      }
    }
  }
);

// Proxy: Analyze quiz
router.post(
  "/analyze-quiz",
  authMiddleware, // Changed from authenticateJWT to authMiddleware
  async (req, res) => {
    try {
      logger.info(`Analyzing quiz for user: ${req.user.id}`);

      const response = await axios.post(
        `${AI_SERVICE_URL}/api/ai/analyze-quiz`,
        {
          quizData: req.body.quizData,
          answers: req.body.answers,
          userId: req.user.id,
        },
        {
          headers: {
            "X-User-ID": req.user.id,
          },
          timeout: 30000,
        }
      );

      res.json({
        success: true,
        data: response.data,
      });
    } catch (error) {
      logger.error("Error in analyze-quiz proxy:", error.message);

      if (error.response) {
        res.status(error.response.status).json({
          success: false,
          message: error.response.data.error || "Quiz analysis failed",
          details: error.response.data,
        });
      } else {
        res.status(500).json({
          success: false,
          message: "Failed to analyze quiz",
          error: error.message,
        });
      }
    }
  }
);

// Proxy: Batch analyze
router.post(
  "/batch-analyze",
  authMiddleware, // Changed from authenticateJWT to authMiddleware
  async (req, res) => {
    try {
      const response = await axios.post(
        `${AI_SERVICE_URL}/api/ai/batch-analyze`,
        req.body,
        { timeout: 120000 }
      );

      res.json({
        success: true,
        data: response.data,
      });
    } catch (error) {
      logger.error("Error in batch-analyze proxy:", error.message);
      res.status(500).json({
        success: false,
        message: "Batch analysis failed",
        error: error.message,
      });
    }
  }
);

// Proxy: Performance summary
router.post(
  "/performance-summary",
  authMiddleware, // Changed from authenticateJWT to authMiddleware
  async (req, res) => {
    try {
      const response = await axios.post(
        `${AI_SERVICE_URL}/api/ai/performance-summary`,
        {
          ...req.body,
          userId: req.user.id,
        },
        { timeout: 30000 }
      );

      res.json({
        success: true,
        data: response.data,
      });
    } catch (error) {
      logger.error("Error in performance-summary proxy:", error.message);
      res.status(500).json({
        success: false,
        message: "Failed to generate performance summary",
        error: error.message,
      });
    }
  }
);

// Text processing endpoint
router.post(
  "/process-text",
  authMiddleware, // Changed from authenticateJWT to authMiddleware
  async (req, res) => {
    try {
      const { text, operation } = req.body;

      if (!text) {
        return res.status(400).json({
          success: false,
          message: "Text is required",
        });
      }

      const response = await axios.post(
        `${AI_SERVICE_URL}/api/ai/process-text`,
        { text, operation: operation || "analyze", userId: req.user.id },
        { timeout: 30000 }
      );

      res.json({
        success: true,
        data: response.data,
      });
    } catch (error) {
      logger.error("Error in text processing:", error.message);
      res.status(500).json({
        success: false,
        message: "Text processing failed",
        error: error.message,
      });
    }
  }
);

// Image processing endpoint
router.post(
  "/process-image",
  authMiddleware, // Changed from authenticateJWT to authMiddleware
  upload.single("image"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "No image file provided",
        });
      }

      const formData = new FormData();
      formData.append("image", req.file.buffer, {
        filename: req.file.originalname,
        contentType: req.file.mimetype,
      });
      formData.append("userId", req.user.id);

      const response = await axios.post(
        `${AI_SERVICE_URL}/api/ai/process-image`,
        formData,
        {
          headers: formData.getHeaders(),
          timeout: 60000,
        }
      );

      res.json({
        success: true,
        data: response.data,
      });
    } catch (error) {
      logger.error("Error in image processing:", error.message);
      res.status(500).json({
        success: false,
        message: "Image processing failed",
        error: error.message,
      });
    }
  }
);

// Get AI service status
router.get("/status", authMiddleware, async (req, res) => {
  try {
    const response = await axios.get(`${AI_SERVICE_URL}/health`, {
      timeout: 3000,
    });
    res.json({
      success: true,
      status: "connected",
      ai_service: response.data,
      backend_port: process.env.PORT || 5000,
      ai_service_url: AI_SERVICE_URL,
    });
  } catch (error) {
    res.json({
      success: false,
      status: "disconnected",
      error: error.message,
      ai_service_url: AI_SERVICE_URL,
    });
  }
});

export default router;
