// api/aiApi.js
import axios from "axios";

// Separate instance for Python Flask AI backend (port 5001)
const AI_API = axios.create({
  baseURL: "http://localhost:5001/api", // Python Flask on port 5001
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor
AI_API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log(
      "🤖 [AI Service] Request:",
      config.method.toUpperCase(),
      config.url
    );
    return config;
  },
  (error) => {
    console.error("🤖 [AI Service] Request Error:", error);
    return Promise.reject(error);
  }
);

// Response interceptor
AI_API.interceptors.response.use(
  (response) => {
    console.log(
      "🤖 [AI Service] Response:",
      response.status,
      response.config.url
    );
    return response;
  },
  (error) => {
    console.error("🤖 [AI Service] Error:", {
      url: error.config?.url,
      status: error.response?.status,
      message: error.message,
      data: error.response?.data,
    });
    return Promise.reject(error);
  }
);

export default AI_API;
