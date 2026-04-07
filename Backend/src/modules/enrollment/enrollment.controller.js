// ai-lms-backend/src/modules/enrollment/enrollment.controller.js

import {
  enrollStudent,
  getStudentEnrollments,
  getCourseEnrollments,
  unenrollStudent,
  getEnrollmentById,
  checkEnrollmentStatus,
  completeLesson,
  getEnrollmentStats,
} from "./enrollment.service.js";
import {
  success,
  created,
  error as apiError,
  notFound,
  badRequest,
} from "../../utils/apiResponse.js";
import { HTTP_STATUS, ENROLLMENT_STATUS } from "../../utils/constants.js";

// ============================================
// STUDENT ENROLLMENT CONTROLLERS
// ============================================

/**
 * Enroll a student in a course
 * POST /api/v1/enrollments/:courseId
 */
// Student enroll in course - WITH DETAILED ERROR LOGGING
export const enrollController = async (req, res) => {
  try {
    const { courseId } = req.params;
    const studentId = req.user._id;

    console.log("========== ENROLLMENT CONTROLLER DEBUG ==========");
    console.log("Course ID:", courseId);
    console.log("Student ID:", studentId);

    // Check if already enrolled
    console.log("Checking existing enrollment...");
    const existing = await checkEnrollmentStatus(studentId, courseId);
    console.log("Existing enrollment result:", existing);

    if (existing) {
      console.log("Already enrolled");
      return res.status(400).json({
        success: false,
        message: "You are already enrolled in this course",
      });
    }

    console.log("No existing enrollment found, proceeding to enroll...");
    const enrollment = await enrollStudent(studentId, courseId);
    console.log("Enrollment created successfully:", enrollment);
    console.log("==============================================");

    return res.status(201).json({
      success: true,
      data: enrollment,
      message: "Successfully enrolled in course",
    });
  } catch (err) {
    console.error("========== ENROLLMENT CONTROLLER ERROR ==========");
    console.error("Error name:", err.name);
    console.error("Error message:", err.message);
    console.error("Error stack:", err.stack);
    console.error("================================================");

    // Send error response directly
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to enroll in course",
      error: process.env.NODE_ENV === "development" ? err.stack : undefined,
    });
  }
};
/**
 * Get logged-in user's courses (works for students, instructors, and admins)
 * GET /api/v1/enrollments/my-courses
 */
// Get logged-in user's courses (works for students, instructors, and admins)
export const getMyCoursesController = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const userRole = req.user.role;

    console.log(`Getting courses for user ${userId} with role ${userRole}`);

    let result;

    // Different behavior based on role
    if (userRole === "student") {
      // Students see their enrolled courses
      result = await getStudentEnrollments(userId);
      return success(res, result, "Enrolled courses fetched successfully");
    } else if (userRole === "instructor") {
      // Instructors see courses they teach
      return success(
        res,
        { enrollments: [] },
        "Instructors don't have enrollments. View your taught courses in the Courses section."
      );
    } else if (userRole === "admin") {
      // Admins can see all enrollments or their own if they are also a student
      return success(
        res,
        { enrollments: [] },
        "Admin view - No enrollments shown"
      );
    } else {
      return success(res, { enrollments: [] }, "No enrollments found");
    }
  } catch (err) {
    console.error("Get my courses error:", err);
    next(err);
  }
};

/**
 * Get enrollment by ID
 * GET /api/v1/enrollments/:enrollmentId
 */
export const getEnrollmentController = async (req, res, next) => {
  try {
    const { enrollmentId } = req.params;
    const userId = req.user._id;

    const enrollment = await getEnrollmentById(enrollmentId, userId);

    if (!enrollment) {
      return notFound(res, "Enrollment not found");
    }

    return success(res, enrollment, "Enrollment fetched successfully");
  } catch (err) {
    console.error("Get enrollment error:", err);
    next(err);
  }
};

/**
 * Get enrollment progress
 * GET /api/v1/enrollments/:enrollmentId/progress
 */
export const getProgressController = async (req, res, next) => {
  try {
    const { enrollmentId } = req.params;
    const userId = req.user._id;

    const enrollment = await getEnrollmentById(enrollmentId, userId);

    if (!enrollment) {
      return notFound(res, "Enrollment not found");
    }

    return success(
      res,
      {
        progress: enrollment.progress || 0,
        completedLessons: enrollment.completedLessons || [],
        status: enrollment.status,
        totalLessons: enrollment.course?.lessons?.length || 0,
      },
      "Progress fetched successfully"
    );
  } catch (err) {
    console.error("Get progress error:", err);
    next(err);
  }
};

/**
 * Complete a lesson
 * POST /api/v1/enrollments/:enrollmentId/lessons/complete
 */
export const completeLessonController = async (req, res, next) => {
  try {
    const { enrollmentId } = req.params;
    const { lessonId } = req.body;
    const userId = req.user._id;

    if (!lessonId) {
      return badRequest(res, "Lesson ID is required");
    }

    const result = await completeLesson(enrollmentId, lessonId, userId);
    return success(res, result, "Lesson marked as completed");
  } catch (err) {
    console.error("Complete lesson error:", err);
    next(err);
  }
};

/**
 * Unenroll/withdraw from course
 * DELETE /api/v1/enrollments/:enrollmentId
 */
export const unenrollController = async (req, res, next) => {
  try {
    const { enrollmentId } = req.params;
    const userId = req.user._id;

    const enrollment = await unenrollStudent(enrollmentId, userId);

    if (!enrollment) {
      return notFound(res, "Enrollment not found");
    }

    return success(res, enrollment, "Successfully unenrolled from course");
  } catch (err) {
    console.error("Unenroll error:", err);
    next(err);
  }
};

// ============================================
// INSTRUCTOR/ADMIN ENROLLMENT CONTROLLERS
// ============================================

/**
 * Get students enrolled in a course (Instructor/Admin only)
 * GET /api/v1/enrollments/course/:courseId
 // ============================================
// INSTRUCTOR/ADMIN ENROLLMENT CONTROLLERS
// ============================================

/**
 * Get students enrolled in a course (Instructor/Admin only)
 * GET /api/v1/enrollments/course/:courseId
 */
export const getCourseStudentsController = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const { status, page, limit } = req.query;

    console.log(`Getting students for course ${courseId}`);

    const result = await getCourseEnrollments(courseId, {
      status,
      page,
      limit,
    });

    // ✅ FIX: Populate the student data before sending response
    // You need to modify the getCourseEnrollments function or populate here
    return success(res, result, "Course students fetched successfully");
  } catch (err) {
    console.error("Get course students error:", err);
    next(err);
  }
};
// ============================================
// STATISTICS CONTROLLERS
// ============================================

/**
 * Get enrollment statistics for current user
 * GET /api/v1/enrollments/stats/my
 */
export const getMyStatsController = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const role = req.user.role;

    const stats = await getEnrollmentStats(userId, role);

    return success(res, stats, "Enrollment statistics fetched successfully");
  } catch (err) {
    console.error("Get my stats error:", err);
    next(err);
  }
};

/**
 * Get enrollment statistics overview (Instructor/Admin only)
 * GET /api/v1/enrollments/stats/overview
 */
export const getStatsController = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const role = req.user.role;

    const stats = await getEnrollmentStats(userId, role);

    return success(res, stats, "Enrollment statistics fetched successfully");
  } catch (err) {
    console.error("Get stats error:", err);
    next(err);
  }
};

// ============================================
// BULK OPERATIONS (Admin only)
// ============================================

/**
 * Get all enrollments (Admin only)
 * GET /api/v1/enrollments/admin/all
 */
export const getAllEnrollmentsController = async (req, res, next) => {
  try {
    // This would need a service function to get all enrollments
    // For now, return a message
    return success(res, [], "All enrollments endpoint - to be implemented");
  } catch (err) {
    console.error("Get all enrollments error:", err);
    next(err);
  }
};
