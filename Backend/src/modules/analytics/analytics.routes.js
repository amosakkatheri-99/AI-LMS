import express from "express";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import {
  roleMiddleware,
  isInstructor,
  isAdmin,
} from "../../middlewares/role.middleware.js";
import {
  getCourseAnalytics,
  getAssignmentAnalytics,
  getStudentPerformance,
  getInstructorAnalytics,
  getAdminAnalytics,
  getPlatformOverview,
  getRevenueAnalytics,
  getEngagementAnalytics,
} from "./analytics.controller.js";

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Course analytics - Instructors and Admins
router.get(
  "/course/:courseId",
  roleMiddleware("instructor", "admin"),
  getCourseAnalytics // ✅ Make sure this function is exported
);

// Assignment analytics - Instructors and Admins
router.get(
  "/assignment/:assignmentId",
  roleMiddleware("instructor", "admin"),
  getAssignmentAnalytics // ✅ Make sure this function is exported
);

// Student performance - Students can view own, Instructors/Admins can view any
router.get(
  "/student/me",
  roleMiddleware("student", "instructor", "admin"),
  getStudentPerformance // ✅ Make sure this function is exported
);

router.get(
  "/student/:studentId",
  roleMiddleware("instructor", "admin"),
  getStudentPerformance // ✅ Make sure this function is exported
);

// Instructor analytics - Instructors view own, Admins view any
router.get(
  "/instructor/me",
  roleMiddleware("instructor", "admin"),
  getInstructorAnalytics // ✅ Make sure this function is exported
);

router.get(
  "/instructor/:instructorId",
  isAdmin,
  getInstructorAnalytics // ✅ Make sure this function is exported
);

// Admin dashboard
router.get(
  "/admin/dashboard",
  isAdmin,
  getAdminAnalytics // ✅ Make sure this function is exported
);

// Platform overview - Admin only
router.get(
  "/platform/overview",
  isAdmin,
  getPlatformOverview // ✅ Make sure this function is exported
);

// Revenue analytics - Admin only
router.get(
  "/revenue",
  isAdmin,
  getRevenueAnalytics // ✅ Make sure this function is exported
);

// Engagement analytics - Instructors and Admins
router.get(
  "/engagement",
  roleMiddleware("instructor", "admin"),
  getEngagementAnalytics // ✅ Make sure this function is exported
);

export default router;
