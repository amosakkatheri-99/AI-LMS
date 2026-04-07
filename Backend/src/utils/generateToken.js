import jwt from "jsonwebtoken";
import env from "../config/env.js";

const generateToken = (user, expiresIn = "7d") => {
  try {
    // Check if user exists and has required fields
    if (!user) {
      throw new Error("User object is required");
    }

    // Get user ID safely (handle both object and document)
    const userId = user._id || user.id;

    if (!userId) {
      throw new Error("User ID is required");
    }

    // Get JWT secret from env
    const jwtSecret = env.JWT_SECRET || process.env.JWT_SECRET;

    if (!jwtSecret) {
      throw new Error("JWT_SECRET is not defined in environment variables");
    }

    // Create payload
    const payload = {
      id: userId.toString(),
      email: user.email,
      role: user.role,
    };

    // Generate token
    const token = jwt.sign(payload, jwtSecret, {
      expiresIn: expiresIn,
    });

    return token;
  } catch (error) {
    console.error("Token generation error:", error.message);
    throw new Error("Failed to generate authentication token");
  }
};

export default generateToken;
