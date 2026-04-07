import express from "express";
import axios from "axios";
import logger from "../../config/logger.js";
import { authenticateJWT } from "../../middlewares/auth.middleware.js";
import multer from "multer";
import FormData from "form-data";

const router = express.Router();
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || "http://localhost:5001";

// Configure multer for file uploads (to forward to AI service)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

// Middleware to check AI service health
const checkAIService = async (req, res, next) => {
  try {
    const response = await axios.get(`${AI_SERVICE_URL}/health`, {
      timeout: 3000,
    });
    if (response.status === 200) {
      next();
    } else {
      throw new Error("AI service unhealthy");
    }
  } catch (error) {
    logger.error("AI Service unavailable:", error.message);
    res.status(503).json({
      success: false,
      message: "AI Service is currently unavailable",
      error: error.message,
    });
  }
};

// Health check for AI service (proxy)
router.get("/health", async (req, res) => {
  try {
    const response = await axios.get(`${AI_SERVICE_URL}/health`);
    res.json({
      success: true,
      ai_service: response.data,
      backend: "healthy",
    });
  } catch (error) {
    res.status(503).json({
      success: false,
      message: "AI Service unreachable",
      error: error.message,
    });
  }
});

// Proxy: Analyze assignment (with file upload)
router.post(
  "/analyze-assignment",
  authenticateJWT,
  upload.single("file"),
  checkAIService,
  async (req, res) => {
    try {
      logger.info(`Analyzing assignment for user: ${req.user.id}`);

      // Forward file and form data to AI service
      const formData = new FormData();

      if (req.file) {
        formData.append("file", req.file.buffer, {
          filename: req.file.originalname,
          contentType: req.file.mimetype,
        });
      }

      // Forward all form fields
      Object.keys(req.body).forEach((key) => {
        formData.append(key, req.body[key]);
      });

      // Add user info from JWT
      formData.append("userId", req.user.id);
      formData.append("userEmail", req.user.email);

      const response = await axios.post(
        `${AI_SERVICE_URL}/api/ai/analyze-assignment`,
        formData,
        {
          headers: {
            ...formData.getHeaders(),
            "X-User-ID": req.user.id,
          },
          timeout: 60000, // 60 seconds timeout for AI processing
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
        // Forward AI service error response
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
  authenticateJWT,
  checkAIService,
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
  authenticateJWT,
  checkAIService,
  async (req, res) => {
    try {
      const response = await axios.post(
        `${AI_SERVICE_URL}/api/ai/batch-analyze`,
        req.body,
        { timeout: 120000 } // 2 minutes for batch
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
  authenticateJWT,
  checkAIService,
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

// New: Text processing endpoint
router.post(
  "/process-text",
  authenticateJWT,
  checkAIService,
  async (req, res) => {
    try {
      const { text, operation } = req.body; // operation: sentiment, summarize, analyze

      const response = await axios.post(
        `${AI_SERVICE_URL}/api/ai/process-text`,
        { text, operation, userId: req.user.id },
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

// New: Image processing endpoint
router.post(
  "/process-image",
  authenticateJWT,
  upload.single("image"),
  checkAIService,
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

// WebSocket connection status (for real-time updates)
router.get("/ws-status", authenticateJWT, (req, res) => {
  res.json({
    success: true,
    websocket: "available",
    ai_service: `${AI_SERVICE_URL}`,
    realtime_supported: true,
  });
});

export default router;
