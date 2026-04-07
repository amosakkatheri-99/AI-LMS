import Submission from "./submission.model.js";
import { ASSIGNMENT_STATUS } from "../../utils/constants.js";
import mongoose from "mongoose";
export const createSubmission = async (data) => {
  try {
    console.log("Creating submission for assignment:", data.assignment);
    console.log("Submission data:", data);

    // Make sure content is provided
    if (!data.content) {
      throw new Error("Submission content is required");
    }

    const submission = await Submission.create(data);

    const populatedSubmission = await Submission.findById(submission._id)
      .populate("student", "name email profile")
      .populate({
        path: "assignment",
        populate: {
          path: "course",
          select: "title",
        },
      });

    console.log("Submission created successfully:", populatedSubmission._id);
    return populatedSubmission;
  } catch (error) {
    console.error("Create submission error:", error.message);
    throw error;
  }
};
/**
 * Get submissions by assignment with pagination
 */
export const getSubmissionsByAssignment = async (
  assignmentId,
  options = {}
) => {
  try {
    const { page, limit, status } = options;

    const query = { assignment: assignmentId };
    if (status) query.status = status;

    if (page && limit) {
      const pageNum = parseInt(page);
      const limitNum = parseInt(limit);
      const skip = (pageNum - 1) * limitNum;

      const [submissions, total] = await Promise.all([
        Submission.find(query)
          .populate("student", "name email profile")
          .populate({
            path: "assignment",
            select: "title dueDate points",
          })
          .skip(skip)
          .limit(limitNum)
          .sort({ submittedAt: -1, grade: -1 }),
        Submission.countDocuments(query),
      ]);

      return {
        submissions,
        total,
        page: pageNum,
        limit: limitNum,
        pagination: true,
      };
    }

    return await Submission.find(query)
      .populate("student", "name email profile")
      .populate({
        path: "assignment",
        select: "title dueDate points",
      })
      .sort({ submittedAt: -1, grade: -1 });
  } catch (error) {
    console.error("Get submissions by assignment error:", error.message);
    throw error;
  }
};

/**
 * Get student's specific submission for an assignment
 */
export const getStudentSubmission = async (assignmentId, studentId) => {
  try {
    return await Submission.findOne({
      assignment: assignmentId,
      student: studentId,
    })
      .populate("student", "name email")
      .populate("assignment", "title dueDate points");
  } catch (error) {
    console.error("Get student submission error:", error.message);
    throw error;
  }
};

/**
 * Get all submissions by a student
 */
export const getStudentSubmissions = async (studentId, options = {}) => {
  try {
    const { page, limit, assignmentId } = options;

    const query = { student: studentId };
    if (assignmentId) query.assignment = assignmentId;

    if (page && limit) {
      const pageNum = parseInt(page);
      const limitNum = parseInt(limit);
      const skip = (pageNum - 1) * limitNum;

      const [submissions, total] = await Promise.all([
        Submission.find(query)
          .populate({
            path: "assignment",
            populate: {
              path: "course",
              select: "title",
            },
          })
          .skip(skip)
          .limit(limitNum)
          .sort({ createdAt: -1 }),
        Submission.countDocuments(query),
      ]);

      return {
        submissions,
        total,
        page: pageNum,
        limit: limitNum,
        pagination: true,
      };
    }

    return await Submission.find(query)
      .populate({
        path: "assignment",
        populate: {
          path: "course",
          select: "title",
        },
      })
      .sort({ createdAt: -1 });
  } catch (error) {
    console.error("Get student submissions error:", error.message);
    throw error;
  }
};

/**
 * Get submission by ID
 */
export const getSubmissionById = async (submissionId) => {
  try {
    return await Submission.findById(submissionId)
      .populate("student", "name email profile")
      .populate({
        path: "assignment",
        populate: {
          path: "course",
          select: "title instructor",
        },
      })
      .populate("feedback.givenBy", "name email");
  } catch (error) {
    console.error("Get submission by id error:", error.message);
    throw error;
  }
};

/**
 * Grade a submission
 */
export const gradeSubmission = async (
  submissionId,
  grade,
  feedback,
  instructorId
) => {
  try {
    const submission = await Submission.findById(submissionId);

    if (!submission) {
      throw new Error("Submission not found");
    }

    submission.grade = grade;
    submission.feedback = {
      text: feedback,
      givenBy: instructorId,
      givenAt: new Date(),
    };
    submission.status = ASSIGNMENT_STATUS.GRADED;
    submission.gradedAt = new Date();

    await submission.save();

    return await getSubmissionById(submissionId);
  } catch (error) {
    console.error("Grade submission error:", error.message);
    throw error;
  }
};

/**
 * Resubmit an assignment (create new version)
 */
export const resubmitSubmission = async (
  submissionId,
  newContent,
  newAttachments = []
) => {
  try {
    const submission = await Submission.findById(submissionId);

    if (!submission) {
      throw new Error("Submission not found");
    }

    // Save current version to history
    submission.previousVersions.push({
      content: submission.content,
      attachments: submission.attachments,
      submittedAt: submission.submittedAt,
    });

    // Update with new submission
    submission.content = newContent;
    submission.attachments = newAttachments;
    submission.submittedAt = new Date();
    submission.status = ASSIGNMENT_STATUS.SUBMITTED;
    submission.grade = null;
    submission.feedback = null;
    submission.attemptNumber += 1;

    await submission.save();

    return await getSubmissionById(submissionId);
  } catch (error) {
    console.error("Resubmit submission error:", error.message);
    throw error;
  }
};

/**
 * Get submission statistics for an assignment
 */
export const getSubmissionStats = async (assignmentId) => {
  try {
    const [total, submitted, graded, late] = await Promise.all([
      Submission.countDocuments({ assignment: assignmentId }),
      Submission.countDocuments({
        assignment: assignmentId,
        status: ASSIGNMENT_STATUS.SUBMITTED,
      }),
      Submission.countDocuments({
        assignment: assignmentId,
        status: ASSIGNMENT_STATUS.GRADED,
      }),
      Submission.countDocuments({
        assignment: assignmentId,
        isLate: true,
      }),
    ]);

    // Calculate average grade
    const gradedSubmissions = await Submission.find({
      assignment: assignmentId,
      status: ASSIGNMENT_STATUS.GRADED,
    }).select("grade");

    const averageGrade =
      gradedSubmissions.length > 0
        ? gradedSubmissions.reduce((sum, s) => sum + s.grade, 0) /
          gradedSubmissions.length
        : 0;

    return {
      total,
      submitted,
      graded,
      late,
      pending: total - graded,
      averageGrade: Math.round(averageGrade * 10) / 10,
    };
  } catch (error) {
    console.error("Get submission stats error:", error.message);
    throw error;
  }
};
