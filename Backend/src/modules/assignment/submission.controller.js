import mongoose from "mongoose";
import Assignment from "../assignment/assignment.model.js";
import * as submissionService from "./submission.service.js";
import {
  success,
  created,
  error,
  notFound,
  badRequest,
} from "../../utils/apiResponse.js";
import { HTTP_STATUS, ASSIGNMENT_STATUS } from "../../utils/constants.js";
export const submitAssignment = async (req, res, next) => {
  try {
    const { assignmentId, content } = req.body;
    const studentId = req.user._id;

    console.log("📝 Submitting assignment:", { assignmentId, studentId });
    console.log("📎 File:", req.file);

    // Check if assignment exists
    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      return notFound(res, "Assignment not found");
    }

    // Check if assignment is overdue
    if (new Date(assignment.dueDate) < new Date()) {
      return badRequest(res, "Assignment is overdue and cannot be submitted");
    }

    // Check if student has already submitted
    const existingSubmission = await submissionService.getStudentSubmission(
      assignmentId,
      studentId
    );

    if (existingSubmission && existingSubmission.status !== "rejected") {
      return badRequest(res, "You have already submitted this assignment");
    }

    // Prepare submission data
    let submissionContent = content;
    let attachments = [];
    let grade = null;

    // Handle file upload
    if (req.file) {
      attachments.push({
        filename: req.file.originalname,
        fileUrl: req.file.path || `/uploads/${req.file.filename}`,
        fileType: req.file.mimetype,
        fileSize: req.file.size,
      });

      if (!submissionContent) {
        submissionContent = `File submission: ${req.file.originalname}`;
      }
    }

    // Handle quiz submission
    if (content && typeof content === "string") {
      try {
        const quizData = JSON.parse(content);
        if (
          quizData.type === "quiz" &&
          assignment.type === "quiz" &&
          assignment.questions?.length > 0
        ) {
          let score = 0;
          let totalPoints = 0;

          assignment.questions.forEach((question, index) => {
            const userAnswer = quizData.answers[question._id || index];
            totalPoints += question.points || 1;
            if (userAnswer === question.correctAnswer) {
              score += question.points || 1;
            }
          });

          const percentageScore = (score / totalPoints) * 100;
          const finalScore =
            (percentageScore / 100) * (assignment.points || 100);
          grade = Math.round(finalScore);

          quizData.grade = {
            score: grade,
            maxScore: assignment.points || 100,
            autoGraded: true,
            feedback: `Auto-graded: ${Math.round(
              percentageScore
            )}% (${score}/${totalPoints} points)`,
          };

          submissionContent = JSON.stringify(quizData);
        }
      } catch (e) {
        console.log("Content is not JSON, treating as plain text");
      }
    }

    // Create submission
    const submissionData = {
      assignment: assignmentId,
      student: studentId,
      content: submissionContent || "No content provided",
      attachments,
      submittedAt: new Date(),
      isLate: false,
      status: ASSIGNMENT_STATUS.SUBMITTED,
      ...(grade !== null && { grade }),
    };

    const submission = await submissionService.createSubmission(submissionData);

    console.log("✅ Submission created with ID:", submission._id.toString());

    // Return response with _id at root level (what frontend expects)
    return res.status(201).json({
      success: true,
      message: "Assignment submitted successfully",
      timestamp: new Date().toISOString(),
      _id: submission._id, // This is what frontend checks for
      id: submission._id,
      submissionId: submission._id,
      data: {
        _id: submission._id,
        id: submission._id,
        submissionId: submission._id,
        assignmentId: assignmentId,
        studentId: studentId,
        status: submission.status,
        submittedAt: submission.submittedAt,
        content: submission.content,
        attachments: submission.attachments,
        grade: submission.grade,
        isLate: submission.isLate,
        createdAt: submission.createdAt,
      },
    });
  } catch (error) {
    console.error("❌ Submit assignment error:", error);
    next(error);
  }
};
/**
 * Instructor views submissions for an assignment
 */
export const getSubmissionsByAssignment = async (req, res, next) => {
  try {
    const { assignmentId } = req.params;
    const { page, limit, status } = req.query;

    // Check if assignment exists
    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      return notFound(res, "Assignment not found");
    }

    // Check authorization (only instructor of the course or admin)
    const Course = mongoose.model("Course");
    const course = await Course.findById(assignment.course);

    if (
      course.instructor.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return error(
        res,
        "Not authorized to view these submissions",
        HTTP_STATUS.FORBIDDEN
      );
    }

    const submissions = await submissionService.getSubmissionsByAssignment(
      assignmentId,
      { page, limit, status }
    );

    return success(res, submissions, "Submissions fetched successfully");
  } catch (error) {
    next(error);
  }
};

/**
 * Student views their own submissions
 */
export const getMySubmissions = async (req, res, next) => {
  try {
    const studentId = req.user._id;
    const { page, limit, assignmentId } = req.query;

    const submissions = await submissionService.getStudentSubmissions(
      studentId,
      { page, limit, assignmentId }
    );

    return success(res, submissions, "Your submissions fetched successfully");
  } catch (error) {
    next(error);
  }
};

/**
 * Instructor grades a submission
 */
export const gradeSubmission = async (req, res, next) => {
  try {
    const { submissionId } = req.params;
    const { grade, feedback } = req.body;

    // Validate grade
    if (grade < 0 || grade > 100) {
      return badRequest(res, "Grade must be between 0 and 100");
    }

    const submission = await submissionService.getSubmissionById(submissionId);
    if (!submission) {
      return notFound(res, "Submission not found");
    }

    // Check authorization
    const Assignment = mongoose.model("Assignment");
    const assignment = await Assignment.findById(submission.assignment);
    const Course = mongoose.model("Course");
    const course = await Course.findById(assignment.course);

    if (
      course.instructor.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return error(
        res,
        "Not authorized to grade this submission",
        HTTP_STATUS.FORBIDDEN
      );
    }

    const gradedSubmission = await submissionService.gradeSubmission(
      submissionId,
      grade,
      feedback,
      req.user._id
    );

    return success(res, gradedSubmission, "Submission graded successfully");
  } catch (error) {
    next(error);
  }
};

/**
 * Student resubmits assignment (if allowed)
 */
export const resubmitAssignment = async (req, res, next) => {
  try {
    const { submissionId } = req.params;
    const { content, attachments } = req.body;

    const submission = await submissionService.getSubmissionById(submissionId);
    if (!submission) {
      return notFound(res, "Submission not found");
    }

    // Check if student owns this submission
    if (submission.student._id.toString() !== req.user._id.toString()) {
      return error(res, "Not authorized to resubmit", HTTP_STATUS.FORBIDDEN);
    }

    // Check if submission can be resubmitted (not graded or resubmission allowed)
    if (submission.status === ASSIGNMENT_STATUS.GRADED) {
      return error(
        res,
        "Cannot resubmit a graded assignment",
        HTTP_STATUS.FORBIDDEN
      );
    }

    const resubmitted = await submissionService.resubmitSubmission(
      submissionId,
      content,
      attachments
    );

    return success(res, resubmitted, "Assignment resubmitted successfully");
  } catch (error) {
    next(error);
  }
};

/**
 * Get submission by ID (with authorization)
 */
export const getSubmissionById = async (req, res, next) => {
  try {
    const { submissionId } = req.params;

    const submission = await submissionService.getSubmissionById(submissionId);
    if (!submission) {
      return notFound(res, "Submission not found");
    }

    // Check authorization (student can view own, instructor can view their course submissions)
    if (submission.student._id.toString() !== req.user._id.toString()) {
      const Assignment = mongoose.model("Assignment");
      const assignment = await Assignment.findById(submission.assignment);
      const Course = mongoose.model("Course");
      const course = await Course.findById(assignment.course);

      if (
        course.instructor.toString() !== req.user._id.toString() &&
        req.user.role !== "admin"
      ) {
        return error(
          res,
          "Not authorized to view this submission",
          HTTP_STATUS.FORBIDDEN
        );
      }
    }

    return success(res, submission, "Submission fetched successfully");
  } catch (error) {
    next(error);
  }
};

// Export all functions
export default {
  submitAssignment,
  getSubmissionsByAssignment,
  getMySubmissions,
  gradeSubmission,
  resubmitAssignment,
  getSubmissionById,
};
