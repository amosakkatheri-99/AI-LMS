import express from "express";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import {
  roleMiddleware,
  isInstructor,
  isAdmin,
} from "../../middlewares/role.middleware.js";
import {
  validateBody,
  validateParams,
} from "../../middlewares/validate.middleware.js";
import {
  createAssignment,
  getAssignmentsByCourse,
  getAssignmentById,
  updateAssignment,
  deleteAssignment,
  getAllAssignments,
  togglePublishAssignment,
  getAssignmentStats,
} from "./assignment.controller.js";
import {
  createAssignmentSchema,
  updateAssignmentSchema,
  assignmentIdSchema,
  courseIdSchema,
} from "./assignment.validation.js";

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

/*
  INSTRUCTOR ROUTES
*/

// Create assignment (instructor only)
router.post(
  "/",
  isInstructor,
  validateBody(createAssignmentSchema),
  createAssignment
);

// Update assignment (instructor only)
router.put(
  "/:id",
  isInstructor,
  validateParams(assignmentIdSchema),
  validateBody(updateAssignmentSchema),
  updateAssignment
);

// Delete assignment (instructor only)
router.delete(
  "/:id",
  isInstructor,
  validateParams(assignmentIdSchema),
  deleteAssignment
);

// Publish/unpublish assignment (instructor only)
router.patch(
  "/:id/publish",
  isInstructor,
  validateParams(assignmentIdSchema),
  togglePublishAssignment
);

// Get assignment statistics for a course (instructor only)
router.get(
  "/stats/:courseId",
  isInstructor,
  validateParams(courseIdSchema),
  getAssignmentStats
);

/*
  STUDENT/INSTRUCTOR/ADMIN ROUTES
*/

// Get assignments by course
router.get(
  "/course/:courseId",
  validateParams(courseIdSchema),
  getAssignmentsByCourse
);

// Get single assignment by ID
router.get("/:id", validateParams(assignmentIdSchema), getAssignmentById);

/*
  ADMIN ONLY ROUTES
*/

// Get all assignments (admin only)
router.get("/admin/all", isAdmin, getAllAssignments);

export default router;
