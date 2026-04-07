import axios from "axios";

const API_BASE_URL = "http://localhost:5001";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export const askAI = async (message, sessionId = null) => {
  try {
    // If message is an object with message property, extract it
    let questionText = message;
    let sessionIdValue = sessionId;

    if (typeof message === "object") {
      questionText = message.message || message.question;
      sessionIdValue = message.sessionId || sessionId;
    }

    const payload = {
      question: questionText,
    };

    if (sessionIdValue) {
      payload.sessionId = sessionIdValue;
    }

    const response = await api.post("/api/chatbot/ask", payload);
    return response.data;
  } catch (error) {
    console.error("Error in askAI:", error);
    throw error;
  }
};

export const getChatHistory = async () => {
  try {
    const response = await api.get("/api/chatbot/history");
    return response.data;
  } catch (error) {
    console.error("Error getting chat history:", error);
    throw error;
  }
};

export const getChatSession = async (sessionId) => {
  try {
    const response = await api.get(`/chatbot/session/${sessionId}`);
    return response.data;
  } catch (error) {
    console.error("Error getting chat session:", error);
    throw error;
  }
};

export const deleteChatSession = async (sessionId) => {
  try {
    const response = await api.delete(`/chatbot/session/${sessionId}`);
    return response;
  } catch (error) {
    console.error("Error deleting chat session:", error);
    throw error;
  }
};

export const updateChatTitle = async (sessionId, title) => {
  try {
    const response = await api.patch(`/chatbot/session/${sessionId}/title`, {
      title,
    });
    return response.data;
  } catch (error) {
    console.error("Error updating chat title:", error);
    throw error;
  }
};

export const getRecommendations = async (topic = null) => {
  try {
    const response = await api.get("/chatbot/recommendations", {
      params: { topic },
    });
    return response.data;
  } catch (error) {
    console.error("Error getting recommendations:", error);
    throw error;
  }
};

export const analyzeAssignment = async (formData) => {
  try {
    const response = await api.post("/ai/analyze-assignment", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response;
  } catch (error) {
    console.error("Error analyzing assignment:", error);
    throw error;
  }
};

export const analyzeQuiz = async (quizData, answers) => {
  try {
    const response = await api.post("/ai/analyze-quiz", {
      quizData,
      answers,
    });
    return response;
  } catch (error) {
    console.error("Error analyzing quiz:", error);
    throw error;
  }
};
