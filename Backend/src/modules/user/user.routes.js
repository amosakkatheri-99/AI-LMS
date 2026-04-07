import express from "express";
import {
  getUsers,
  getUser,
  updateUserDetails,
  deleteUser,
  updateStatus,
  getProfile, // ✅ This should match exactly
  updateProfile, // ✅ This should match exactly
} from "./user.controller.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import {
  roleMiddleware,
  isAdmin,
  isInstructorOrAdmin,
} from "../../middlewares/role.middleware.js";
import {
  validateBody,
  validateParams,
} from "../../middlewares/validate.middleware.js";
import {
  updateUserSchema,
  updateStatusSchema,
  userIdSchema,
} from "./user.validation.js";

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Profile routes (for logged in user)
router.get("/profile", getProfile);
router.put("/profile", validateBody(updateUserSchema), updateProfile);

// Admin only routes
router.get("/", isAdmin, getUsers);
router.get("/:id", isAdmin, validateParams(userIdSchema), getUser);
router.put(
  "/:id",
  isAdmin,
  validateParams(userIdSchema),
  validateBody(updateUserSchema),
  updateUserDetails
);
router.delete("/:id", isAdmin, validateParams(userIdSchema), deleteUser);
router.patch(
  "/:id/status",
  isAdmin,
  validateParams(userIdSchema),
  validateBody(updateStatusSchema),
  updateStatus
);

export default router;
