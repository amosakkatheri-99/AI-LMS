import Attendance from "./attendance.model.js";
import Course from "../course/course.model.js";
import User from "../user/user.model.js";
import {
  success,
  created,
  error as apiError,
  notFound,
  badRequest,
} from "../../utils/apiResponse.js";
import { ATTENDANCE_STATUS } from "../../utils/constants.js";
import mongoose from "mongoose";

// ============================================
// STUDENT ATTENDANCE
// ============================================

// Get student's own attendance
export const getMyAttendance = async (req, res, next) => {
  try {
    const { date, range = "week", courseId } = req.query;
    const studentId = req.user._id;

    let query = { student: studentId };

    // Filter by course if provided
    if (courseId) {
      query.course = courseId;
    }

    // Date filtering
    if (date) {
      const startDate = new Date(date);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(date);
      endDate.setHours(23, 59, 59, 999);
      query.date = { $gte: startDate, $lte: endDate };
    } else if (range === "week") {
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 7);
      query.date = { $gte: startDate, $lte: endDate };
    } else if (range === "month") {
      const endDate = new Date();
      const startDate = new Date();
      startDate.setMonth(startDate.getMonth() - 1);
      query.date = { $gte: startDate, $lte: endDate };
    }

    const attendance = await Attendance.find(query)
      .populate("course", "title code")
      .populate("markedBy", "name")
      .sort({ date: -1 });

    // Get summary stats
    const totalClasses = attendance.length;
    const present = attendance.filter(
      (a) => a.status === ATTENDANCE_STATUS.PRESENT
    ).length;
    const absent = attendance.filter(
      (a) => a.status === ATTENDANCE_STATUS.ABSENT
    ).length;
    const late = attendance.filter(
      (a) => a.status === ATTENDANCE_STATUS.LATE
    ).length;
    const excused = attendance.filter(
      (a) => a.status === ATTENDANCE_STATUS.EXCUSED
    ).length;

    return success(
      res,
      {
        attendance,
        summary: {
          total: totalClasses,
          present,
          absent,
          late,
          excused,
          percentage:
            totalClasses > 0 ? Math.round((present / totalClasses) * 100) : 0,
        },
      },
      "Attendance fetched successfully"
    );
  } catch (error) {
    console.error("Get my attendance error:", error);
    next(error);
  }
};

// ============================================
// INSTRUCTOR ATTENDANCE
// ============================================

// Get attendance for instructor's courses
export const getInstructorAttendance = async (req, res, next) => {
  try {
    const { courseId, date, studentId, range = "week" } = req.query;
    const instructorId = req.user._id;

    // Get courses taught by instructor
    const courseQuery = { instructor: instructorId };
    if (courseId) {
      courseQuery._id = courseId;
    }

    const courses = await Course.find(courseQuery).distinct("_id");

    if (courses.length === 0) {
      return success(res, { attendance: [], summary: {} }, "No courses found");
    }

    let query = { course: { $in: courses } };

    // Filter by student if provided
    if (studentId) {
      query.student = studentId;
    }

    // Date filtering
    if (date) {
      const startDate = new Date(date);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(date);
      endDate.setHours(23, 59, 59, 999);
      query.date = { $gte: startDate, $lte: endDate };
    } else if (range === "week") {
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 7);
      query.date = { $gte: startDate, $lte: endDate };
    } else if (range === "month") {
      const endDate = new Date();
      const startDate = new Date();
      startDate.setMonth(startDate.getMonth() - 1);
      query.date = { $gte: startDate, $lte: endDate };
    }

    const attendance = await Attendance.find(query)
      .populate("student", "name email profile")
      .populate("course", "title code")
      .populate("markedBy", "name")
      .sort({ date: -1 });

    // Group by course for summary
    const summary = {};
    courses.forEach((courseId) => {
      summary[courseId] = {
        total: 0,
        present: 0,
        absent: 0,
        late: 0,
        excused: 0,
      };
    });

    attendance.forEach((record) => {
      const courseId = record.course._id.toString();
      if (summary[courseId]) {
        summary[courseId].total++;
        summary[courseId][record.status]++;
      }
    });

    return success(
      res,
      {
        attendance,
        summary,
      },
      "Attendance fetched successfully"
    );
  } catch (error) {
    console.error("Get instructor attendance error:", error);
    next(error);
  }
};

// Mark attendance for a course
// Mark attendance for a course
export const markAttendance = async (req, res) => {
  try {
    console.log("📞 markAttendance controller called");
    console.log("Request body:", req.body);

    const { courseId, date, records } = req.body;

    // Validate
    if (!courseId || !date || !records) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields",
      });
    }

    const savedRecords = [];

    for (const record of records) {
      // Check if record exists
      let attendanceRecord = await Attendance.findOne({
        student: record.studentId,
        course: courseId,
        date: new Date(date),
      });

      if (attendanceRecord) {
        // Update
        attendanceRecord.status = record.status;
        attendanceRecord.notes = record.notes;
        await attendanceRecord.save();
      } else {
        // Create
        attendanceRecord = new Attendance({
          student: record.studentId,
          course: courseId,
          date: new Date(date),
          status: record.status,
          notes: record.notes,
          markedBy: req.user._id,
        });
        await attendanceRecord.save();
      }

      savedRecords.push(attendanceRecord);
    }

    res.status(200).json({
      success: true,
      message: `Successfully marked attendance for ${savedRecords.length} students`,
      data: savedRecords,
    });
  } catch (error) {
    console.error("Error in markAttendance:", error);
    res.status(500).json({
      success: false,
      message: "Failed to mark attendance",
      error: error.message,
    });
  }
};
// Get attendance statistics
export const getAttendanceStats = async (req, res, next) => {
  try {
    const { courseId, studentId, range = "month" } = req.query;
    const userId = req.user._id;
    const userRole = req.user.role;

    let query = {};

    // For students - only their own attendance
    if (userRole === "student") {
      query.student = userId;
      if (courseId) query.course = courseId;
    }
    // For instructors - attendance in their courses
    else if (userRole === "instructor") {
      const courses = await Course.find({ instructor: userId }).distinct("_id");
      query.course = { $in: courses };
      if (studentId) query.student = studentId;
      if (courseId) query.course = courseId;
    }
    // For admin - all attendance
    else if (userRole === "admin") {
      if (courseId) query.course = courseId;
      if (studentId) query.student = studentId;
    }

    // Date range
    const endDate = new Date();
    let startDate = new Date();
    if (range === "week") {
      startDate.setDate(startDate.getDate() - 7);
    } else if (range === "month") {
      startDate.setMonth(startDate.getMonth() - 1);
    } else if (range === "semester") {
      startDate.setMonth(startDate.getMonth() - 6);
    }
    query.date = { $gte: startDate, $lte: endDate };

    const stats = await Attendance.aggregate([
      { $match: query },
      {
        $group: {
          _id: {
            course: "$course",
            status: "$status",
            date: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
          },
          count: { $sum: 1 },
        },
      },
      {
        $group: {
          _id: "$_id.course",
          daily: {
            $push: {
              date: "$_id.date",
              status: "$_id.status",
              count: "$count",
            },
          },
          totals: {
            $push: {
              status: "$_id.status",
              count: "$count",
            },
          },
        },
      },
    ]);

    return success(res, stats, "Attendance stats fetched successfully");
  } catch (error) {
    console.error("Get attendance stats error:", error);
    next(error);
  }
};

// ============================================
// ADMIN ATTENDANCE
// ============================================

// Get all attendance (admin only)
export const getAllAttendance = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, courseId, studentId, date } = req.query;

    if (req.user.role !== "admin") {
      return apiError(res, "Admin access required", 403);
    }

    const query = {};
    if (courseId) query.course = courseId;
    if (studentId) query.student = studentId;
    if (date) {
      const startDate = new Date(date);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(date);
      endDate.setHours(23, 59, 59, 999);
      query.date = { $gte: startDate, $lte: endDate };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [attendance, total] = await Promise.all([
      Attendance.find(query)
        .populate("student", "name email")
        .populate("course", "title code")
        .populate("markedBy", "name")
        .skip(skip)
        .limit(parseInt(limit))
        .sort({ date: -1 }),
      Attendance.countDocuments(query),
    ]);

    return success(
      res,
      {
        attendance,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit)),
        },
      },
      "Attendance fetched successfully"
    );
  } catch (error) {
    console.error("Get all attendance error:", error);
    next(error);
  }
};
