import Course from "../course/course.model.js";
import * as assignmentService from "./assignment.service.js";
import {
  success,
  created,
  error,
  notFound,
  badRequest,
} from "../../utils/apiResponse.js";
import { HTTP_STATUS, ASSIGNMENT_STATUS } from "../../utils/constants.js";

/**
 * Create Assignment
 */
export const createAssignment = async (req, res) => {
  try {
    console.log("📥 Received assignment data:", req.body);
    console.log("👤 User:", req.user?._id);

    // 1️⃣ Validate required fields
    if (!req.body.title) {
      return badRequest(res, "Title is required");
    }

    if (!req.body.course) {
      return badRequest(res, "Course ID is required");
    }

    if (!req.body.dueDate) {
      return badRequest(res, "Due date is required");
    }

    // 2️⃣ Check course exists
    const course = await Course.findById(req.body.course);
    if (!course) {
      return notFound(res, "Course not found");
    }

    // 3️⃣ Check logged-in user
    if (!req.user) {
      return error(res, "User not authenticated", HTTP_STATUS.UNAUTHORIZED);
    }

    // 4️⃣ Check instructor ownership
    if (course.instructor.toString() !== req.user._id.toString()) {
      return error(
        res,
        "Not authorized. Only instructor allowed.",
        HTTP_STATUS.FORBIDDEN
      );
    }

    // 5️⃣ Prepare assignment data
    const assignmentData = {
      title: req.body.title,
      description: req.body.description || "",
      instructions: req.body.instructions || "",
      type: req.body.type || "file",
      course: req.body.course,
      dueDate: new Date(req.body.dueDate),
      points: Number(req.body.points) || 100,
      createdBy: req.user._id,
      status: ASSIGNMENT_STATUS.PENDING,
      isPublished: true,
      submissionType: req.body.submissionType || "file",
    };

    // 6️⃣ Add questions if it's a quiz
    if (req.body.type === "quiz") {
      if (!req.body.questions || req.body.questions.length === 0) {
        return badRequest(
          res,
          "Quiz assignments must have at least one question"
        );
      }

      assignmentData.questions = req.body.questions.map((q) => ({
        text: q.text,
        type: q.type,
        points: Number(q.points) || 1,
        correctAnswer: q.correctAnswer,
        options: q.type === "multiple-choice" ? q.options : undefined,
      }));
    }

    // 7️⃣ Create assignment with try-catch for validation errors
    let assignment;
    try {
      assignment = await assignmentService.createAssignment(assignmentData);
    } catch (validationError) {
      console.error("Validation error:", validationError.message);
      return badRequest(res, validationError.message);
    }

    console.log("✅ Assignment created:", assignment._id);

    return created(res, assignment, "Assignment created successfully");
  } catch (error) {
    console.error("❌ Error in createAssignment:", error);
    console.error("Error stack:", error.stack);

    // Handle specific error types
    if (error.message.includes("Validation failed")) {
      return badRequest(res, error.message);
    }

    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((err) => err.message);
      return badRequest(res, messages.join(", "));
    }

    return error(
      res,
      error.message || "Failed to create assignment",
      HTTP_STATUS.INTERNAL_SERVER_ERROR
    );
  }
};

/**
 * Get Assignments By Course
 */
export const getAssignmentsByCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { page, limit, status } = req.query;

    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return notFound(res, "Course not found");
    }

    const result = await assignmentService.getAssignmentsByCourse(courseId, {
      page,
      limit,
      status,
    });

    return success(res, result, "Assignments fetched successfully");
  } catch (error) {
    console.error("❌ Error in getAssignmentsByCourse:", error);
    return error(
      res,
      error.message || "Failed to fetch assignments",
      HTTP_STATUS.INTERNAL_SERVER_ERROR
    );
  }
};

/**
 * Get Assignment By ID
 */
export const getAssignmentById = async (req, res) => {
  try {
    const { id } = req.params;
    const assignment = await assignmentService.getAssignmentById(id);

    if (!assignment) {
      return notFound(res, "Assignment not found");
    }

    return success(res, assignment, "Assignment fetched successfully");
  } catch (error) {
    console.error("❌ Error in getAssignmentById:", error);
    return error(
      res,
      error.message || "Failed to fetch assignment",
      HTTP_STATUS.INTERNAL_SERVER_ERROR
    );
  }
};

/**
 * Update Assignment
 */
export const updateAssignment = async (req, res) => {
  try {
    const { id } = req.params;

    // Get existing assignment
    const existingAssignment = await assignmentService.getAssignmentById(id);
    if (!existingAssignment) {
      return notFound(res, "Assignment not found");
    }

    // Check authorization (only creator or admin)
    if (
      existingAssignment.createdBy._id.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return error(
        res,
        "Not authorized to update this assignment",
        HTTP_STATUS.FORBIDDEN
      );
    }

    // Prepare update data
    const updateData = { ...req.body };

    // Format dueDate if provided
    if (updateData.dueDate) {
      updateData.dueDate = new Date(updateData.dueDate);
    }

    // Format points if provided
    if (updateData.points) {
      updateData.points = Number(updateData.points);
    }

    const updated = await assignmentService.updateAssignment(id, updateData);

    return success(res, updated, "Assignment updated successfully");
  } catch (error) {
    console.error("❌ Error in updateAssignment:", error);

    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((err) => err.message);
      return badRequest(res, messages.join(", "));
    }

    return error(
      res,
      error.message || "Failed to update assignment",
      HTTP_STATUS.INTERNAL_SERVER_ERROR
    );
  }
};

/**
 * Delete Assignment
 */
export const deleteAssignment = async (req, res) => {
  try {
    const { id } = req.params;

    // Get existing assignment
    const existingAssignment = await assignmentService.getAssignmentById(id);
    if (!existingAssignment) {
      return notFound(res, "Assignment not found");
    }

    // Check authorization (only creator or admin)
    if (
      existingAssignment.createdBy._id.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return error(
        res,
        "Not authorized to delete this assignment",
        HTTP_STATUS.FORBIDDEN
      );
    }

    await assignmentService.deleteAssignment(id);

    return success(res, null, "Assignment deleted successfully");
  } catch (error) {
    console.error("❌ Error in deleteAssignment:", error);
    return error(
      res,
      error.message || "Failed to delete assignment",
      HTTP_STATUS.INTERNAL_SERVER_ERROR
    );
  }
};

/**
 * Get All Assignments (Admin only)
 */
export const getAllAssignments = async (req, res) => {
  try {
    const { page, limit, courseId, status } = req.query;

    const assignments = await assignmentService.getAllAssignments({
      page,
      limit,
      courseId,
      status,
    });

    return success(res, assignments, "All assignments fetched successfully");
  } catch (error) {
    console.error("❌ Error in getAllAssignments:", error);
    return error(
      res,
      error.message || "Failed to fetch assignments",
      HTTP_STATUS.INTERNAL_SERVER_ERROR
    );
  }
};

/**
 * Publish/Unpublish Assignment
 */
export const togglePublishAssignment = async (req, res) => {
  try {
    const { id } = req.params;
    const { isPublished } = req.body;

    // Check if assignment exists
    const existingAssignment = await assignmentService.getAssignmentById(id);
    if (!existingAssignment) {
      return notFound(res, "Assignment not found");
    }

    // Check authorization
    if (
      existingAssignment.createdBy._id.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return error(
        res,
        "Not authorized to modify this assignment",
        HTTP_STATUS.FORBIDDEN
      );
    }

    const assignment = await assignmentService.togglePublish(id, isPublished);

    return success(
      res,
      assignment,
      `Assignment ${isPublished ? "published" : "unpublished"} successfully`
    );
  } catch (error) {
    console.error("❌ Error in togglePublishAssignment:", error);
    return error(
      res,
      error.message || "Failed to toggle publish status",
      HTTP_STATUS.INTERNAL_SERVER_ERROR
    );
  }
};

/**
 * Get Assignment Statistics
 */
export const getAssignmentStats = async (req, res) => {
  try {
    const { courseId } = req.params;

    const stats = await assignmentService.getAssignmentStats(courseId);

    return success(res, stats, "Assignment statistics fetched successfully");
  } catch (error) {
    console.error("❌ Error in getAssignmentStats:", error);
    return error(
      res,
      error.message || "Failed to fetch statistics",
      HTTP_STATUS.INTERNAL_SERVER_ERROR
    );
  }
};
