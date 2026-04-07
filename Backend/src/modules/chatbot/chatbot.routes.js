import express from "express";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { validateBody } from "../../middlewares/validate.middleware.js";
import {
  chatWithAI,
  getChatHistory,
  getChatSession,
  deleteChatSession,
  updateChatTitle,
  provideFeedback,
  askCourseQuestion,
  getRecommendations,
  testAuth,
} from "./chatbot.controller.js";
import {
  chatMessageSchema,
  feedbackSchema,
  courseQuestionSchema,
} from "./chatbot.validation.js";

const router = express.Router();

// ✅ Apply auth middleware to ALL routes
router.use(authMiddleware);

// Main chat endpoint
router.post("/", validateBody(chatMessageSchema), chatWithAI);

// Get user's chat history
router.get("/history", getChatHistory);

// Get specific chat session
router.get("/session/:sessionId", getChatSession);

// Update chat title
router.patch("/session/:sessionId/title", updateChatTitle);

// Delete chat session
router.delete("/session/:sessionId", deleteChatSession);

// Provide feedback on AI response
router.post(
  "/session/:sessionId/feedback",
  validateBody(feedbackSchema),
  provideFeedback
);

// Course-specific questions
router.post(
  "/course/:courseId/ask",
  validateBody(courseQuestionSchema),
  askCourseQuestion
);

// Get learning recommendations
router.get("/recommendations", getRecommendations);
// Test auth route - remove after testing
router.get("/test-auth", testAuth);

export default router;
