import express from "express";
import {
  enrollController,
  getMyCoursesController,
  getCourseStudentsController,
  unenrollController,
  completeLessonController,
  getProgressController,
  getStatsController,
} from "./enrollment.controller.js";

import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { roleMiddleware } from "../../middlewares/role.middleware.js";

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

/*
  STUDENT ROUTES
*/

// Student enroll in a course
router.post("/:courseId", roleMiddleware("student"), (req, res, next) => {
  enrollController(req, res, next);
});

// Student view enrolled courses
router.get(
  "/my-courses",
  roleMiddleware("student", "instructor", "admin"),
  getMyCoursesController
);

// Student unenroll from course
router.delete("/:enrollmentId", roleMiddleware("student"), unenrollController);

// Student lesson completion
router.post(
  "/:enrollmentId/lessons/complete",
  roleMiddleware("student"),
  completeLessonController
);

// Student progress tracking
router.get(
  "/:enrollmentId/progress",
  roleMiddleware("student"),
  getProgressController
);

// Student enrollment statistics
router.get("/stats/my", roleMiddleware("student"), getStatsController);

/*
  INSTRUCTOR/ADMIN ROUTES
*/

// Instructor/Admin view course students
router.get(
  "/course/:courseId",
  roleMiddleware("instructor", "admin"),
  getCourseStudentsController
);

// Instructor/Admin view enrollment statistics for their courses
router.get(
  "/stats/overview",
  roleMiddleware("instructor", "admin"),
  getStatsController
);

export default router;
