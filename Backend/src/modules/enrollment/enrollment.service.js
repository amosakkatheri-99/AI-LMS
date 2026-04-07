import Enrollment from "./enrollment.model.js";
import Course from "../course/course.model.js";
import mongoose from "mongoose";
import { ENROLLMENT_STATUS } from "../../utils/constants.js";
export const enrollStudent = async (studentId, courseId) => {
  try {
    console.log("========== ENROLLMENT SERVICE DEBUG ==========");
    console.log("Starting enrollment for student:", studentId);
    console.log("Course ID:", courseId);

    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      console.log("Course not found with ID:", courseId);
      throw new Error("Course not found");
    }
    console.log("Course found:", course.title);

    // Check if already enrolled
    const existingEnrollment = await Enrollment.findOne({
      student: studentId,
      course: courseId,
      status: ENROLLMENT_STATUS.ACTIVE,
    });

    if (existingEnrollment) {
      console.log("Already enrolled in this course");
      throw new Error("Already enrolled in this course");
    }

    // Create enrollment
    console.log("Creating enrollment...");
    const enrollment = await Enrollment.create({
      student: studentId,
      course: courseId,
      enrolledAt: new Date(),
      status: ENROLLMENT_STATUS.ACTIVE,
      progress: 0,
      completedLessons: [],
      lastAccessedAt: new Date(),
      paymentInfo: {
        amount: course.price || 0,
      },
    });

    console.log("Enrollment created. ID:", enrollment._id);

    // Add student to course students array
    await Course.findByIdAndUpdate(courseId, {
      $addToSet: { students: studentId },
      $inc: { enrolledCount: 1 },
    });

    // Fetch and return the populated enrollment
    const populatedEnrollment = await Enrollment.findById(enrollment._id)
      .populate("course", "title description instructor thumbnail price")
      .populate("student", "name email profile");

    console.log("Enrollment successful:", populatedEnrollment);
    console.log("==============================================");

    return populatedEnrollment;
  } catch (error) {
    console.error("Enroll student error:", error.message);
    console.error("Error stack:", error.stack);
    throw error;
  }
};
// Get courses enrolled by student - FIXED WITH POPULATION
export const getStudentEnrollments = async (studentId, options = {}) => {
  try {
    const { status, page, limit } = options;

    const query = { student: studentId };
    if (status) query.status = status;

    if (page && limit) {
      const pageNum = parseInt(page);
      const limitNum = parseInt(limit);
      const skip = (pageNum - 1) * limitNum;

      const enrollments = await Enrollment.find(query)
        .populate({
          path: "course",
          select: "title description instructor thumbnail price duration level",
        })
        .populate({
          path: "student",
          select: "name email profile",
        })
        .skip(skip)
        .limit(limitNum)
        .sort({ lastAccessedAt: -1 })
        .lean();

      const total = await Enrollment.countDocuments(query);

      return {
        enrollments: enrollments || [],
        total,
        page: pageNum,
        limit: limitNum,
      };
    }

    // For non-paginated requests
    const enrollments = await Enrollment.find(query)
      .populate({
        path: "course",
        select: "title description instructor thumbnail price duration level",
      })
      .populate({
        path: "student",
        select: "name email profile",
      })
      .sort({ lastAccessedAt: -1 })
      .lean();

    return {
      enrollments: enrollments || [],
      total: enrollments.length,
      page: 1,
      limit: enrollments.length,
    };
  } catch (error) {
    console.error("Get student enrollments error:", error.message);
    return {
      enrollments: [],
      total: 0,
      page: 1,
      limit: 0,
    };
  }
};

// Get students enrolled in a course

// In enrollment.service.js - FIX THIS FUNCTION

export const getCourseEnrollments = async (courseId, options = {}) => {
  try {
    const { status, page = 1, limit = 10 } = options;
    const skip = (page - 1) * limit;

    const query = { course: courseId };
    if (status) {
      query.status = status;
    }

    // ✅ FIX: Add .populate('student') to get student details
    const enrollments = await Enrollment.find(query)
      .populate("student", "name email avatar") // THIS IS THE KEY FIX!
      .populate("course", "title") // Optional: populate course details
      .skip(skip)
      .limit(limit)
      .sort({ enrolledAt: -1 });

    const total = await Enrollment.countDocuments(query);

    return {
      enrollments,
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      pages: Math.ceil(total / limit),
    };
  } catch (error) {
    console.error("Error in getCourseEnrollments:", error);
    throw error;
  }
};
// Unenroll/withdraw from course
export const unenrollStudent = async (enrollmentId, userId) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const enrollment = await Enrollment.findById(enrollmentId).session(session);

    if (!enrollment) {
      throw new Error("Enrollment not found");
    }

    // Verify ownership
    if (enrollment.student.toString() !== userId) {
      throw new Error("Not authorized to unenroll");
    }

    // Update enrollment status
    enrollment.status = ENROLLMENT_STATUS.DROPPED;
    await enrollment.save({ session });

    // Remove student from course
    await Course.findByIdAndUpdate(
      enrollment.course,
      {
        $pull: { students: userId },
        $inc: { enrolledCount: -1 },
      },
      { session }
    );

    await session.commitTransaction();
    session.endSession();

    return enrollment;
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error("Unenroll student error:", error.message);
    throw error;
  }
};

// Check enrollment status - FIXED to skip population
export const checkEnrollmentStatus = async (studentId, courseId) => {
  try {
    // Don't use populate(null) - just return the document without population
    const enrollment = await Enrollment.findOne({
      student: studentId,
      course: courseId,
      status: ENROLLMENT_STATUS.ACTIVE,
    }).lean(); // Use lean() for better performance since we don't need mongoose docs

    return enrollment;
  } catch (error) {
    console.error("Check enrollment error:", error.message);
    console.error("Error stack:", error.stack);
    throw error;
  }
};

// Complete a lesson
export const completeLesson = async (enrollmentId, lessonId, userId) => {
  try {
    const enrollment = await Enrollment.findById(enrollmentId);

    if (!enrollment) {
      throw new Error("Enrollment not found");
    }

    if (enrollment.student.toString() !== userId) {
      throw new Error("Not authorized");
    }

    // Check if lesson already completed
    const alreadyCompleted = enrollment.completedLessons.some(
      (l) => l.lessonId.toString() === lessonId
    );

    if (!alreadyCompleted) {
      enrollment.completedLessons.push({ lessonId });
      enrollment.lastAccessedAt = new Date();

      // Get total lessons count from course
      const course = await Course.findById(enrollment.course);
      const totalLessons = course.totalLessons || 1;

      // Update progress
      const completedCount = enrollment.completedLessons.length;
      enrollment.progress = Math.round((completedCount / totalLessons) * 100);

      // If progress is 100%, mark as completed
      if (
        enrollment.progress === 100 &&
        enrollment.status === ENROLLMENT_STATUS.ACTIVE
      ) {
        enrollment.status = ENROLLMENT_STATUS.COMPLETED;
        enrollment.completedAt = new Date();
      }

      await enrollment.save();
    }

    return enrollment;
  } catch (error) {
    console.error("Complete lesson error:", error.message);
    throw error;
  }
};

// Get enrollment by ID
export const getEnrollmentById = async (enrollmentId, userId) => {
  try {
    const enrollment = await Enrollment.findById(enrollmentId)
      .populate("course")
      .populate("student", "name email");

    if (!enrollment) return null;

    // Check authorization
    if (enrollment.student._id.toString() !== userId) {
      throw new Error("Not authorized");
    }

    return enrollment;
  } catch (error) {
    console.error("Get enrollment error:", error.message);
    throw error;
  }
};

// Get enrollment statistics
export const getEnrollmentStats = async (userId, role) => {
  try {
    let query = {};

    if (role === "student") {
      query.student = userId;
    } else if (role === "instructor") {
      // Get courses taught by instructor
      const courses = await Course.find({ instructor: userId }).distinct("_id");
      query.course = { $in: courses };
    }

    const [total, active, completed, dropped] = await Promise.all([
      Enrollment.countDocuments(query),
      Enrollment.countDocuments({ ...query, status: ENROLLMENT_STATUS.ACTIVE }),
      Enrollment.countDocuments({
        ...query,
        status: ENROLLMENT_STATUS.COMPLETED,
      }),
      Enrollment.countDocuments({
        ...query,
        status: ENROLLMENT_STATUS.DROPPED,
      }),
    ]);

    return {
      total,
      active,
      completed,
      dropped,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
    };
  } catch (error) {
    console.error("Get enrollment stats error:", error.message);
    throw error;
  }
};
