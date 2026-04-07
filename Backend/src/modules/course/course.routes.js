import express from "express";
import {
  createCourse,
  getCourses,
  getCourse,
  updateCourse,
  deleteCourse,
  // ... other imports
  getCourseVideos, // NEW
  extractYoutubeIds, // NEW
} from "./course.controller.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { roleMiddleware } from "../../middlewares/role.middleware.js";
import { upload } from "../../middlewares/upload.middleware.js";
import { validateBody } from "../../middlewares/validation.middleware.js";
import { createCourseSchema, updateCourseSchema } from "./course.validation.js";

const router = express.Router();

// Public routes
router.get("/", getCourses);
router.get("/:id", getCourse);

// 🔹 NEW: Get course videos
router.get("/:id/videos", authMiddleware, getCourseVideos);

// 🔹 NEW: Extract YouTube IDs
router.post(
  "/extract-youtube",
  authMiddleware,
  roleMiddleware("instructor", "admin"),
  extractYoutubeIds
);

// Protected routes
router.use(authMiddleware);

// Instructor/Admin routes
router.post(
  "/",
  roleMiddleware("instructor", "admin"),
  upload.single("thumbnail"),
  validateBody(createCourseSchema),
  createCourse
);

router.put(
  "/:id",
  roleMiddleware("instructor", "admin"),
  upload.single("thumbnail"),
  validateBody(updateCourseSchema),
  updateCourse
);

router.delete("/:id", roleMiddleware("instructor", "admin"), deleteCourse);

export default router;
