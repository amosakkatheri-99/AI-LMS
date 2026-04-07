import express from "express";
import {
  registerUser,
  loginUser,
  refreshTokenController,
  logoutController,
} from "./auth.controller.js";
import { validateBody } from "../../middlewares/validate.middleware.js";
import {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
} from "./auth.validation.js";
import { authLimiter } from "../../middlewares/rateLimit.middleware.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";

const router = express.Router();

// Public routes with rate limiting
router.post(
  "/register",
  authLimiter,
  validateBody(registerSchema),
  registerUser
);

router.post("/login", authLimiter, validateBody(loginSchema), loginUser);

router.post(
  "/refresh-token",
  authLimiter,
  validateBody(refreshTokenSchema),
  refreshTokenController
);

// Protected routes
router.post("/logout", authMiddleware, logoutController);

// Get current user info
router.get("/me", authMiddleware, (req, res) => {
  res.json({
    success: true,
    user: req.user,
  });
});

export default router;
