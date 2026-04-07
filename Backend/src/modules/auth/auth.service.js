import User from "../user/user.model.js";
import { hashPassword } from "../../utils/hashPassword.js";
import { comparePassword } from "../../utils/comparePassword.js";
import generateToken from "../../utils/generateToken.js";
import { ROLES, USER_STATUS } from "../../utils/constants.js";
import jwt from "jsonwebtoken"; // ADD THIS IMPORT

// 🔹 REGISTER SERVICE
export const register = async (data) => {
  try {
    const { name, email, password, role } = data;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new Error("User already exists with this email");
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user with default status
    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      role: role || ROLES.STUDENT,
      status: USER_STATUS.ACTIVE,
      profile: {
        joinedDate: new Date(),
      },
    });

    console.log(`New user registered: ${email} (${role})`);

    // Remove password from response
    const userResponse = newUser.toObject();
    delete userResponse.password;

    return userResponse;
  } catch (error) {
    console.error("Registration error:", error.message);
    throw error;
  }
};

// 🔹 LOGIN SERVICE

// 🔹 LOGIN SERVICE
// 🔹 LOGIN SERVICE
export const login = async (email, password) => {
  try {
    // Find user with password field included
    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      throw new Error("Invalid email or password");
    }

    // Check if user account is active
    if (user.status !== USER_STATUS.ACTIVE) {
      throw new Error(
        `Your account is ${user.status}. Please contact support.`
      );
    }

    const isMatch = await comparePassword(password, user.password);

    if (!isMatch) {
      throw new Error("Invalid email or password");
    }

    // Generate token with try-catch
    let token, refreshToken;
    try {
      token = generateToken(user);
      refreshToken = generateToken({ id: user._id, type: "refresh" }, "30d");
    } catch (tokenError) {
      console.error("Token generation failed:", tokenError);
      throw new Error("Failed to generate authentication token");
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    // Remove password from response
    const userResponse = user.toObject();
    delete userResponse.password;

    console.log(`User logged in: ${email}`);

    return {
      token,
      refreshToken,
      user: userResponse,
    };
  } catch (error) {
    console.error("Login error:", error.message);
    throw error;
  }
};
// 🔹 REFRESH TOKEN SERVICE
export const refreshToken = async (oldRefreshToken) => {
  try {
    // Verify refresh token logic here
    const decoded = jwt.verify(oldRefreshToken, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      throw new Error("User not found");
    }

    const newToken = generateToken(user);

    return {
      token: newToken,
    };
  } catch (error) {
    console.error("Refresh token error:", error.message);
    throw new Error("Invalid refresh token");
  }
};

// 🔹 LOGOUT SERVICE
export const logout = async (userId) => {
  try {
    // Any cleanup needed on logout
    console.log(`User logged out: ${userId}`);
    return { success: true };
  } catch (error) {
    console.error("Logout error:", error.message);
    throw error;
  }
};
