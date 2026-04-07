import jwt from "jsonwebtoken";
import User from "../modules/user/user.model.js";
import env from "../config/env.js";
import { error as errorResponse } from "../utils/apiResponse.js";
import { HTTP_STATUS } from "../utils/constants.js";

export const authMiddleware = async (req, res, next) => {
  try {
    let token;

    console.log("🔐 Auth middleware - Headers:", req.headers); // Debug

    // ✅ Extract token from header
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer ")
    ) {
      token = req.headers.authorization.split(" ")[1];
      console.log("✅ Token extracted from header");
    }
    // ✅ Extract token from cookies (optional)
    else if (req.cookies?.token) {
      token = req.cookies.token;
      console.log("✅ Token extracted from cookies");
    }

    if (!token) {
      console.log("❌ Auth failed: No token provided");
      console.log("Authorization header:", req.headers.authorization);
      return errorResponse(
        res,
        "Not authorized, no token",
        HTTP_STATUS.UNAUTHORIZED
      );
    }

    console.log("🔐 Token received, verifying...");

    // ✅ Verify token
    let decoded;
    try {
      decoded = jwt.verify(token, env.JWT_SECRET);
      console.log("✅ Token verified successfully");
      console.log("Decoded token:", {
        id: decoded.id || decoded._id,
        role: decoded.role,
      });
    } catch (jwtError) {
      console.log("❌ JWT verification failed:", jwtError.message);
      if (jwtError.name === "TokenExpiredError") {
        return errorResponse(
          res,
          "Token expired, please login again",
          HTTP_STATUS.UNAUTHORIZED
        );
      }
      return errorResponse(res, "Invalid token", HTTP_STATUS.UNAUTHORIZED);
    }

    // ✅ EXTRA SAFETY: check decoded payload
    if (!decoded || (!decoded.id && !decoded._id)) {
      console.log("❌ Auth failed: Invalid token payload", decoded);
      return errorResponse(
        res,
        "Invalid token payload",
        HTTP_STATUS.UNAUTHORIZED
      );
    }

    const userId = decoded.id || decoded._id;
    console.log("🔐 Looking up user with ID:", userId);

    // ✅ Fetch user
    const user = await User.findById(userId).select("-password").lean();

    if (!user) {
      console.log("❌ Auth failed: User not found with ID:", userId);
      return errorResponse(res, "User not found", HTTP_STATUS.UNAUTHORIZED);
    }

    console.log(`✅ User found: ${user.email} (${user.role})`);

    // ✅ Check user status
    if (user.status === "inactive" || user.status === "suspended") {
      console.log(`❌ Auth failed: User is ${user.status}`);
      return errorResponse(
        res,
        "Your account is not active",
        HTTP_STATUS.FORBIDDEN
      );
    }

    // ✅ Attach user with both id and _id for compatibility
    req.user = {
      ...user,
      id: user._id.toString(),
      _id: user._id,
    };

    console.log(
      `✅ Auth success: ${user.email} (${user.role}) - ID: ${req.user.id}`
    );

    next();
  } catch (err) {
    console.error("🔥 Auth middleware error:", err.message);
    console.error(err.stack);
    return errorResponse(
      res,
      "Authentication failed",
      HTTP_STATUS.UNAUTHORIZED
    );
  }
};
