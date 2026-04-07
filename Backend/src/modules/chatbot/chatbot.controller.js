import * as chatbotService from "./chatbot.service.js";
import { success, error } from "../../utils/apiResponse.js";
import { HTTP_STATUS } from "../../utils/constants.js";

/**
 * Send message to AI and get response
 */
export const chatWithAI = async (req, res) => {
  try {
    const { message, sessionId, context } = req.body;
    const userId = req.user?.id || "64b123456789abcdef123456"; // temp userId

    if (!message) {
      return error(res, "Message is required", HTTP_STATUS.BAD_REQUEST);
    }

    const result = await chatbotService.processMessage(
      userId,
      message,
      sessionId,
      context
    );

    return success(res, result, "AI response generated successfully");
  } catch (err) {
    console.error("chatWithAI error:", err);
    return error(
      res,
      err.message || "Internal Server Error",
      HTTP_STATUS.INTERNAL_SERVER_ERROR
    );
  }
};

/**
 * Get chat history for a user
 */
export const getChatHistory = async (req, res) => {
  try {
    if (!req.user) {
      return error(res, "User not authenticated", HTTP_STATUS.UNAUTHORIZED);
    }

    const userId = req.user.id;
    const { page = 1, limit = 20 } = req.query;

    const result = await chatbotService.getUserChatHistory(userId, {
      page,
      limit,
    });

    return success(res, result, "Chat history fetched successfully");
  } catch (error) {
    console.error("Get Chat History Error:", error);
    return error(
      res,
      error.message || "Internal Server Error",
      HTTP_STATUS.INTERNAL_SERVER_ERROR
    );
  }
};

/**
 * Get a specific chat session
 */
export const getChatSession = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const userId = req.user.id;

    const session = await chatbotService.getChatSession(sessionId, userId);

    if (!session) {
      return error(res, "Chat session not found", HTTP_STATUS.NOT_FOUND);
    }

    return success(res, session, "Chat session fetched successfully");
  } catch (err) {
    console.error("Error:", err);
    return error(
      res,
      err.message || "Internal Server Error",
      HTTP_STATUS.INTERNAL_SERVER_ERROR
    );
  }
};

/**
 * Delete a chat session
 */
/**
 * Delete a chat session
 */
export const deleteChatSession = async (req, res) => {
  try {
    const { sessionId } = req.params;

    // Debug logs
    console.log("Delete request received:");
    console.log("- Session ID:", sessionId);
    console.log("- User object:", req.user);

    // Check if user exists in request
    if (!req.user) {
      console.error("❌ User not found in request");
      return error(res, "User not authenticated", HTTP_STATUS.UNAUTHORIZED);
    }

    // Get user ID (handle both formats)
    const userId = req.user.id || req.user._id;

    if (!userId) {
      console.error("❌ User ID not found in req.user:", req.user);
      return error(res, "Invalid user data", HTTP_STATUS.UNAUTHORIZED);
    }

    console.log(
      `✅ Attempting to delete session: ${sessionId} for user: ${userId}`
    );

    const session = await chatbotService.deleteChatSession(sessionId, userId);

    console.log(`✅ Session deleted successfully: ${sessionId}`);
    return success(res, session, "Chat session deleted successfully");
  } catch (err) {
    console.error("❌ Error deleting chat session:", err);

    if (err.message === "Session not found") {
      return error(res, "Chat session not found", HTTP_STATUS.NOT_FOUND);
    }

    return error(
      res,
      err.message || "Internal Server Error",
      HTTP_STATUS.INTERNAL_SERVER_ERROR
    );
  }
};

/**
 * Update chat session title
 */
export const updateChatTitle = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { title } = req.body;
    const userId = req.user.id;

    const updated = await chatbotService.updateChatTitle(
      sessionId,
      userId,
      title
    );

    return success(res, updated, "Chat title updated successfully");
  } catch (err) {
    console.error("Error:", err);
    return error(
      res,
      err.message || "Internal Server Error",
      HTTP_STATUS.INTERNAL_SERVER_ERROR
    );
  }
};

/**
 * Provide feedback on AI response
 */
export const provideFeedback = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { rating, comment } = req.body;
    const userId = req.user.id;

    const feedback = await chatbotService.addFeedback(
      sessionId,
      userId,
      rating,
      comment
    );

    return success(res, feedback, "Feedback submitted successfully");
  } catch (err) {
    console.error("Error:", err);
    return error(
      res,
      err.message || "Internal Server Error",
      HTTP_STATUS.INTERNAL_SERVER_ERROR
    );
  }
};

/**
 * Get AI response for course-specific questions
 */
export const askCourseQuestion = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { question } = req.body;
    const userId = req.user.id;

    const answer = await chatbotService.answerCourseQuestion(
      userId,
      courseId,
      question
    );

    return success(res, answer, "Course question answered successfully");
  } catch (err) {
    console.error("Error:", err);
    return error(
      res,
      err.message || "Internal Server Error",
      HTTP_STATUS.INTERNAL_SERVER_ERROR
    );
  }
};

/**
 * Get learning recommendations
 */
export const getRecommendations = async (req, res) => {
  try {
    const userId = req.user.id;
    const { topic } = req.query;

    const recommendations = await chatbotService.getLearningRecommendations(
      userId,
      topic
    );

    return success(
      res,
      recommendations,
      "Recommendations fetched successfully"
    );
  } catch (err) {
    console.error("Error:", err);
    return error(
      res,
      err.message || "Internal Server Error",
      HTTP_STATUS.INTERNAL_SERVER_ERROR
    );
  }
};

/**
 * Test authentication endpoint
 */
export const testAuth = async (req, res) => {
  try {
    console.log("Test auth endpoint called");
    console.log("User:", req.user);

    res.json({
      success: true,
      user: {
        id: req.user.id,
        email: req.user.email,
        name: req.user.name,
        role: req.user.role,
      },
      message: "Authentication is working!",
    });
  } catch (error) {
    console.error("Test auth error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};
