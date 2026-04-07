import ChatSession from "./chatbot.model.js";
import Course from "../course/course.model.js";
import Assignment from "../assignment/assignment.model.js";
import User from "../user/user.model.js";
import { v4 as uuidv4 } from "uuid";
import OpenAI from "openai";
import env from "../../config/env.js";

// Initialize OpenAI with API key from env
const openai = new OpenAI({
  apiKey: env.OPENAI_API_KEY,
});

/**
 * Generate AI response using OpenAI
 */
const generateOpenAIResponse = async (message, context = {}, history = []) => {
  try {
    console.log("🧠 Calling OpenAI...");

    const systemPrompt = `
You are an AI assistant for a Learning Management System (LMS).

Rules:
- Speak naturally like a human (NOT robotic)
- DO NOT repeat the user's question
- DO NOT say "Regarding..."
- Be helpful, clear, and friendly
- Keep answers short unless detail is needed
- If it's a casual message (like "hi", "how are you"), respond normally

Context: ${JSON.stringify(context)}
`;

    const messages = [
      { role: "system", content: systemPrompt },
      ...history.map((msg) => ({
        role: msg.role,
        content: msg.content,
      })),
      { role: "user", content: message },
    ];

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini", // 🔥 upgraded model
      messages,
      temperature: 0.7,
      max_tokens: 300,
    });

    const aiResponse = completion?.choices?.[0]?.message?.content;

    if (!aiResponse) {
      throw new Error("Empty AI response");
    }

    console.log("✅ OpenAI success");

    return aiResponse;
  } catch (error) {
    console.error("❌ OpenAI FAILED:", error.message);

    // 👇 IMPORTANT: Only fallback if OpenAI really fails
    return generateSmartFallback(message, context);
  }
};
const generateSmartFallback = async (message, context = {}) => {
  const msg = message.toLowerCase();

  // Natural replies (NO "Regarding")
  if (msg.includes("hi") || msg.includes("hello")) {
    return "Hello! 😊 How can I help you today?";
  }

  if (msg.includes("how are you")) {
    return "I'm doing great! Thanks for asking 😊 How can I assist you?";
  }

  if (msg.includes("course")) {
    return "We have multiple courses available. You can explore them in your dashboard or ask me about a specific topic!";
  }

  if (msg.includes("assignment")) {
    return "You can check your assignments in the dashboard. Need help with a specific one?";
  }

  return "I'm here to help with your courses, assignments, or learning questions. What would you like to know?";
};
/**
 * Generate mock AI response (fallback)
 */
const generateMockAIResponse = async (message, context = {}) => {
  console.log("Using mock AI response for:", message);

  // Simulate AI thinking time
  await new Promise((resolve) => setTimeout(resolve, 1000));

  // Different response types based on context
  if (context.courseId) {
    return (
      `📚 **Course Assistant**: Here's information about this course:\n\n` +
      `Based on your question "${message}", I can help you with:\n` +
      `• Course materials and resources\n` +
      `• Assignment deadlines\n` +
      `• Study tips and recommendations\n\n` +
      `Is there anything specific about this course you'd like to know?`
    );
  }

  if (context.assignmentId) {
    return (
      `📝 **Assignment Helper**: About your assignment:\n\n` +
      `Your question: "${message}"\n\n` +
      `I can assist you with:\n` +
      `• Understanding the requirements\n` +
      `• Providing examples\n` +
      `• Checking your work\n\n` +
      `What aspect would you like help with?`
    );
  }

  // General responses
  const responses = [
    `I understand you're asking about "${message}". Here's what I can tell you...`,
    `That's a great question! Let me help you with "${message}".`,
    `I'd be happy to assist with "${message}". Here's what you need to know...`,
    `Regarding "${message}", I can provide some insights...`,
  ];

  const randomResponse =
    responses[Math.floor(Math.random() * responses.length)];

  // Add educational tips based on keywords
  const lowerMessage = message.toLowerCase();
  let additionalTip = "";

  if (lowerMessage.includes("study") || lowerMessage.includes("learn")) {
    additionalTip =
      "\n\n💡 **Study Tip**: Try the Pomodoro technique - study for 25 minutes, then take a 5-minute break!";
  } else if (
    lowerMessage.includes("assignment") ||
    lowerMessage.includes("homework")
  ) {
    additionalTip =
      "\n\n📌 **Assignment Tip**: Break down complex assignments into smaller, manageable tasks.";
  } else if (lowerMessage.includes("exam") || lowerMessage.includes("test")) {
    additionalTip =
      "\n\n🎯 **Exam Prep**: Create a study schedule and practice with past papers if available.";
  }

  return randomResponse + additionalTip;
};

/**
 * Process a message and generate AI response
 */
export const processMessage = async (
  userId,
  message,
  sessionId = null,
  context = {}
) => {
  try {
    console.log(`Processing message for user ${userId}:`, message);

    // Find or create chat session
    let chatSession;
    if (sessionId) {
      chatSession = await ChatSession.findOne({
        sessionId,
        user: userId,
        status: "active",
      });
    }

    if (!chatSession) {
      // Create new session
      const newSessionId = uuidv4();
      const title =
        message.length > 50 ? message.substring(0, 47) + "..." : message;

      chatSession = await ChatSession.create({
        user: userId,
        sessionId: newSessionId,
        title,
        messages: [],
        context,
      });
    }

    // Add user message to session
    chatSession.addMessage("user", message);
    await chatSession.save();

    // Get conversation history for context
    const history = chatSession.getConversationHistory(10);

    // Generate AI response using OpenAI (with fallback to mock)
    let aiResponse;
    try {
      aiResponse = await generateOpenAIResponse(
        message,
        {
          ...chatSession.context,
          ...context,
        },
        history.slice(-5)
      ); // Last 5 messages for context
    } catch (openAIError) {
      console.error("OpenAI failed, using mock response:", openAIError.message);
      aiResponse = await generateMockAIResponse(message, {
        ...chatSession.context,
        ...context,
      });
    }

    // Add AI response to session
    chatSession.addMessage("assistant", aiResponse);
    await chatSession.save();

    return {
      sessionId: chatSession.sessionId,
      message: aiResponse,
      timestamp: new Date(),
      metadata: {
        messageCount: chatSession.metadata.messageCount,
        tokenCount: chatSession.metadata.tokenCount,
      },
    };
  } catch (error) {
    console.error("Process message error:", error.message);
    throw error;
  }
};

/**
 * Get user's chat history
 */
export const getUserChatHistory = async (userId, options = {}) => {
  try {
    const { page = 1, limit = 20, sessionId } = options;

    const query = { user: userId, status: "active" };
    if (sessionId) query.sessionId = sessionId;

    if (page && limit) {
      const pageNum = parseInt(page);
      const limitNum = parseInt(limit);
      const skip = (pageNum - 1) * limitNum;

      const [sessions, total] = await Promise.all([
        ChatSession.find(query)
          .select("sessionId title messages updatedAt metadata.messageCount")
          .sort({ updatedAt: -1 })
          .skip(skip)
          .limit(limitNum),
        ChatSession.countDocuments(query),
      ]);

      // Format sessions to show preview
      const formattedSessions = sessions.map((session) => ({
        sessionId: session.sessionId,
        title: session.title,
        lastMessage:
          session.messages.length > 0
            ? session.messages[session.messages.length - 1].content.substring(
                0,
                100
              ) + "..."
            : null,
        lastMessageTime: session.updatedAt,
        messageCount: session.metadata.messageCount,
        preview: session.messages.slice(-2).map((m) => ({
          role: m.role,
          content:
            m.content.substring(0, 50) + (m.content.length > 50 ? "..." : ""),
        })),
      }));

      return {
        sessions: formattedSessions,
        total,
        page: pageNum,
        limit: limitNum,
        hasMore: skip + sessions.length < total,
      };
    }

    return await ChatSession.find(query).sort({ updatedAt: -1 });
  } catch (error) {
    console.error("Get chat history error:", error.message);
    throw error;
  }
};

/**
 * Get a specific chat session
 */
export const getChatSession = async (sessionId, userId) => {
  try {
    const session = await ChatSession.findOne({
      sessionId,
      user: userId,
      status: "active",
    });

    if (!session) return null;

    return {
      sessionId: session.sessionId,
      title: session.title,
      messages: session.messages.map((m) => ({
        role: m.role,
        content: m.content,
        timestamp: m.timestamp,
      })),
      context: session.context,
      metadata: session.metadata,
      createdAt: session.createdAt,
      updatedAt: session.updatedAt,
    };
  } catch (error) {
    console.error("Get chat session error:", error.message);
    throw error;
  }
};
/**
 * Delete a chat session
 */
/**
 * Delete a chat session
 */
export const deleteChatSession = async (sessionId, userId) => {
  try {
    console.log(`🔍 Looking for session: ${sessionId} for user: ${userId}`);

    // Validate inputs
    if (!sessionId) {
      throw new Error("Session ID is required");
    }

    if (!userId) {
      throw new Error("User ID is required");
    }

    // Convert userId to string if it's an ObjectId
    const userIdStr = userId.toString();

    const session = await ChatSession.findOne({
      sessionId: sessionId,
      user: userIdStr,
    });

    if (!session) {
      console.log(`❌ Session not found: ${sessionId} for user: ${userIdStr}`);

      // Check if session exists but with different user
      const sessionExists = await ChatSession.findOne({ sessionId: sessionId });
      if (sessionExists) {
        console.log(
          `⚠️ Session exists but belongs to different user. Session user: ${sessionExists.user}, Request user: ${userIdStr}`
        );
      }

      throw new Error("Session not found");
    }

    console.log(`✅ Session found: ${sessionId}`);
    console.log(`- Title: ${session.title}`);
    console.log(`- Status: ${session.status}`);
    console.log(`- Message count: ${session.messages.length}`);

    // Check if already deleted
    if (session.status === "deleted") {
      console.log(`ℹ️ Session already deleted: ${sessionId}`);
      return {
        sessionId: session.sessionId,
        message: "Session already deleted",
        alreadyDeleted: true,
      };
    }

    session.status = "deleted";
    await session.save();

    console.log(`✅ Session marked as deleted: ${sessionId}`);
    return session;
  } catch (error) {
    console.error("❌ Service Delete Error:", error.message);
    throw error;
  }
};

/**
 * Update chat session title
 */
export const updateChatTitle = async (sessionId, userId, title) => {
  try {
    const session = await ChatSession.findOneAndUpdate(
      { sessionId, user: userId },
      { title },
      { new: true }
    );
    return session;
  } catch (error) {
    console.error("Update chat title error:", error.message);
    throw error;
  }
};

/**
 * Add feedback to a chat session
 */
export const addFeedback = async (sessionId, userId, rating, comment) => {
  try {
    const session = await ChatSession.findOne({ sessionId, user: userId });

    if (!session) {
      throw new Error("Chat session not found");
    }

    session.metadata.feedback = {
      rating,
      comment,
      givenAt: new Date(),
    };

    await session.save();

    return session.metadata.feedback;
  } catch (error) {
    console.error("Add feedback error:", error.message);
    throw error;
  }
};

/**
 * Answer course-specific questions
 */
export const answerCourseQuestion = async (userId, courseId, question) => {
  try {
    // Get course details for context
    const course = await Course.findById(courseId).populate(
      "instructor",
      "name"
    );

    if (!course) {
      throw new Error("Course not found");
    }

    // Create context with course info
    const context = {
      type: "course_question",
      courseId,
      courseTitle: course.title,
      instructor: course.instructor?.name,
      description:
        course.description?.substring(0, 200) || "No description available",
    };

    // Process the question with course context
    const result = await processMessage(userId, question, null, context);

    return {
      ...result,
      courseInfo: {
        title: course.title,
        instructor: course.instructor?.name,
      },
    };
  } catch (error) {
    console.error("Answer course question error:", error.message);
    throw error;
  }
};

/**
 * Get learning recommendations
 */
export const getLearningRecommendations = async (userId, topic = null) => {
  try {
    // Get user's chat history
    const userSessions = await ChatSession.find({
      user: userId,
      status: "active",
    })
      .sort({ updatedAt: -1 })
      .limit(50);

    // Extract topics from chat history
    const topics = new Set();
    userSessions.forEach((session) => {
      session.messages.forEach((msg) => {
        if (msg.role === "user") {
          const words = msg.content.toLowerCase().split(" ");
          words.forEach((word) => {
            if (
              word.length > 4 &&
              ![
                "what",
                "where",
                "when",
                "why",
                "how",
                "does",
                "can",
                "will",
              ].includes(word)
            ) {
              topics.add(word);
            }
          });
        }
      });
    });

    // Get recommended courses based on topics
    const topicArray = topic ? [topic] : Array.from(topics).slice(0, 5);

    const recommendedCourses = await Course.find({
      $or: [
        { title: { $regex: topicArray.join("|"), $options: "i" } },
        { description: { $regex: topicArray.join("|"), $options: "i" } },
        { tags: { $in: topicArray } },
      ],
      status: "published",
    })
      .limit(5)
      .select("title description thumbnail level instructor")
      .populate("instructor", "name");

    return {
      topics: topicArray,
      recommendations: recommendedCourses,
      message:
        topicArray.length > 0
          ? `Based on your interests in ${topicArray.join(
              ", "
            )}, I recommend these courses:`
          : "Chat with me more to get personalized course recommendations!",
    };
  } catch (error) {
    console.error("Get recommendations error:", error.message);
    throw error;
  }
};

// In your frontend, after sending a message, log the response
const handleSendMessage = async (message) => {
  try {
    const response = await sendMessage(message, sessionId);
    console.log("Message response:", response);
    console.log("Session ID from response:", response.data.sessionId);

    // If you get a new session ID, update it
    if (response.data.sessionId && !sessionId) {
      setSessionId(response.data.sessionId);
    }
  } catch (error) {
    console.error("Error sending message:", error);
  }
};
