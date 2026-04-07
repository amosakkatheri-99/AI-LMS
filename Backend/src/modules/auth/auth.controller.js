import { register, login, refreshToken, logout } from "./auth.service.js";
import { success, created } from "../../utils/apiResponse.js";

export const registerUser = async (req, res, next) => {
  try {
    const user = await register(req.body);

    // FIXED: No need to call toObject() - service already returns plain object
    return created(res, user, "User registered successfully");
  } catch (error) {
    next(error);
  }
};

export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const result = await login(email, password);

    // Set token in cookie (optional)
    if (result.token) {
      res.cookie("token", result.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      });
    }

    return success(res, result, "Login successful");
  } catch (error) {
    // Check if it's an authentication error
    if (error.message === "Invalid email or password") {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }
    next(error);
  }
};
export const refreshTokenController = async (req, res, next) => {
  try {
    const { refreshToken: token } = req.body;
    const result = await refreshToken(token);
    return success(res, result, "Token refreshed successfully");
  } catch (error) {
    next(error);
  }
};

export const logoutController = async (req, res, next) => {
  try {
    // Clear cookie
    res.clearCookie("token");

    // Call logout service if user exists
    if (req.user && req.user.id) {
      await logout(req.user.id);
    }

    return success(res, null, "Logged out successfully");
  } catch (error) {
    next(error);
  }
};
