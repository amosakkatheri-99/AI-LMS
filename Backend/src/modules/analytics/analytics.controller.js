import * as analyticsService from "./analytics.service.js";
import { success, error } from "../../utils/apiResponse.js";
import { HTTP_STATUS } from "../../utils/constants.js";

/**
 * Get course analytics (enrollments, assignments, attendance)
 */
export const getCourseAnalytics = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const { timeframe } = req.query;

    const data = await analyticsService.getCourseAnalytics(courseId, timeframe);
    return success(res, data, "Course analytics fetched successfully");
  } catch (error) {
    next(error);
  }
};

/**
 * Get assignment analytics
 */
export const getAssignmentAnalytics = async (req, res, next) => {
  try {
    const { assignmentId } = req.params;
    const data = await analyticsService.getAssignmentAnalytics(assignmentId);
    return success(res, data, "Assignment analytics fetched successfully");
  } catch (error) {
    next(error);
  }
};

/**
 * Get student performance analytics
 */
export const getStudentPerformance = async (req, res, next) => {
  try {
    const studentId = req.params.studentId || req.user._id;
    const { courseId, timeframe } = req.query;

    // Check authorization
    if (
      studentId !== req.user._id.toString() &&
      req.user.role !== "instructor" &&
      req.user.role !== "admin"
    ) {
      return error(
        res,
        "Not authorized to view this student's data",
        HTTP_STATUS.FORBIDDEN
      );
    }

    const data = await analyticsService.getStudentPerformance(
      studentId,
      courseId,
      timeframe
    );
    return success(
      res,
      data,
      "Student performance analytics fetched successfully"
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Get instructor analytics
 */
export const getInstructorAnalytics = async (req, res, next) => {
  try {
    const instructorId = req.params.instructorId || req.user._id;
    const { timeframe } = req.query;

    // Check authorization
    if (instructorId !== req.user._id.toString() && req.user.role !== "admin") {
      return error(
        res,
        "Not authorized to view this instructor's data",
        HTTP_STATUS.FORBIDDEN
      );
    }

    const data = await analyticsService.getInstructorAnalytics(
      instructorId,
      timeframe
    );
    return success(res, data, "Instructor analytics fetched successfully");
  } catch (error) {
    next(error);
  }
};

/**
 * Get admin dashboard analytics
 */
export const getAdminAnalytics = async (req, res, next) => {
  try {
    const { timeframe } = req.query;
    const data = await analyticsService.getAdminAnalytics(timeframe);
    return success(res, data, "Admin analytics fetched successfully");
  } catch (error) {
    next(error);
  }
};

/**
 * Get platform overview statistics
 */
export const getPlatformOverview = async (req, res, next) => {
  try {
    const data = await analyticsService.getPlatformOverview();
    return success(res, data, "Platform overview fetched successfully");
  } catch (error) {
    next(error);
  }
};

/**
 * Get revenue analytics (for paid courses)
 */
export const getRevenueAnalytics = async (req, res, next) => {
  try {
    const { startDate, endDate, instructorId } = req.query;
    const data = await analyticsService.getRevenueAnalytics(
      startDate,
      endDate,
      instructorId
    );
    return success(res, data, "Revenue analytics fetched successfully");
  } catch (error) {
    next(error);
  }
};

/**
 * Get engagement analytics
 */
export const getEngagementAnalytics = async (req, res, next) => {
  try {
    const { courseId, timeframe } = req.query;
    const data = await analyticsService.getEngagementAnalytics(
      courseId,
      timeframe
    );
    return success(res, data, "Engagement analytics fetched successfully");
  } catch (error) {
    next(error);
  }
};
