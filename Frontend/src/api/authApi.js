import API, { apiPost } from "./axios";

// Register new user
export const registerUser = async (userData) => {
  try {
    console.log(
      "Attempting to register at:",
      API.defaults.baseURL + "/auth/register"
    );
    console.log("Request data:", userData);

    const response = await API.post("/auth/register", userData);
    console.log("Register response:", response);

    if (response.data.success && response.data.data?.token) {
      localStorage.setItem("token", response.data.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.data.user));
    }
    return response.data;
  } catch (error) {
    console.error("Register error details:", {
      message: error.message,
      code: error.code,
      config: error.config,
      response: error.response,
    });

    // Better error messages
    if (error.code === "ECONNREFUSED" || error.message === "Network Error") {
      throw {
        message:
          "Cannot connect to server. Please check if backend is running on port 5000",
        success: false,
      };
    }

    throw (
      error.response?.data || { message: "Registration failed", success: false }
    );
  }
};

// Login user
export const loginUser = async (email, password) => {
  try {
    console.log(
      "Attempting to login at:",
      API.defaults.baseURL + "/auth/login"
    );
    console.log("Login email:", email);

    const response = await API.post("/auth/login", { email, password });
    console.log("Login response:", response);

    if (response.data.success && response.data.data?.token) {
      localStorage.setItem("token", response.data.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.data.user));
    }
    return response.data;
  } catch (error) {
    console.error("Login error details:", {
      message: error.message,
      code: error.code,
      config: error.config,
      response: error.response,
      stack: error.stack,
    });

    // Handle network errors
    if (error.code === "ECONNREFUSED" || error.message === "Network Error") {
      throw {
        message:
          "Cannot connect to server. Please ensure backend is running on http://localhost:5000",
        success: false,
      };
    }

    throw error.response?.data || { message: "Login failed", success: false };
  }
};

// Logout user
export const logoutUser = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.location.href = "/login";
};

// Get current user from localStorage
export const getCurrentUser = () => {
  const user = localStorage.getItem("user");
  return user ? JSON.parse(user) : null;
};

// Check if user is authenticated
export const isAuthenticated = () => {
  return !!localStorage.getItem("token");
};

// Refresh token
export const refreshToken = async () => {
  try {
    console.log("Refreshing token...");
    const response = await API.post("/auth/refresh-token");
    console.log("Refresh response:", response);

    if (response.data.success && response.data.data?.token) {
      localStorage.setItem("token", response.data.data.token);
    }
    return response.data;
  } catch (error) {
    console.error("Token refresh error:", error);
    throw error.response?.data || { message: "Token refresh failed" };
  }
};

// Test connection function (add this temporarily)
export const testConnection = async () => {
  try {
    console.log("Testing connection to:", API.defaults.baseURL);
    const response = await API.get("/health"); // if you have a health endpoint
    console.log("Connection test successful:", response);
    return true;
  } catch (error) {
    console.error("Connection test failed:", error.message);
    return false;
  }
};
