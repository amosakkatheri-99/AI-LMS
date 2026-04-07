import Attendance from "./attendance.model.js";
import Course from "../course/course.model.js";
import User from "../user/user.model.js";
import { ATTENDANCE_STATUS } from "../../utils/constants.js";

/**
 * Mark attendance for a single student
 */
export const markAttendance = async (data) => {
  try {
    console.log("Marking attendance for student:", data.student);

    const attendance = await Attendance.create(data);

    return await Attendance.findById(attendance._id)
      .populate("student", "name email")
      .populate("course", "title")
      .populate("markedBy", "name email");
  } catch (error) {
    console.error("Mark attendance error:", error.message);
    throw error;
  }
};

/**
 * Mark bulk attendance
 */
export const markBulkAttendance = async (
  courseId,
  date,
  attendanceRecords,
  markedBy
) => {
  try {
    const attendanceData = attendanceRecords.map((record) => ({
      course: courseId,
      student: record.studentId,
      date,
      status: record.status,
      markedBy,
      notes: record.notes,
      isLate: record.isLate || false,
      lateMinutes: record.lateMinutes || 0,
    }));

    // Use insertMany with ordered: false to continue even if some records fail
    const result = await Attendance.insertMany(attendanceData, {
      ordered: false,
    });

    return await Attendance.find({ _id: { $in: result.map((r) => r._id) } })
      .populate("student", "name email")
      .populate("course", "title");
  } catch (error) {
    console.error("Bulk attendance error:", error.message);
    throw error;
  }
};

/**
 * Check if attendance already exists
 */
export const checkExistingAttendance = async (studentId, courseId, date) => {
  try {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return await Attendance.findOne({
      student: studentId,
      course: courseId,
      date: { $gte: startOfDay, $lte: endOfDay },
    });
  } catch (error) {
    console.error("Check existing attendance error:", error.message);
    throw error;
  }
};

/**
 * Get attendance by course with filters
 */
export const getAttendanceByCourse = async (courseId, filters = {}) => {
  try {
    const { startDate, endDate, studentId, status } = filters;

    const query = { course: courseId };

    // Date range filter
    if (startDate || endDate) {
      query.date = {};
      if (startDate) {
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        query.date.$gte = start;
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.date.$lte = end;
      }
    }

    if (studentId) query.student = studentId;
    if (status) query.status = status;

    return await Attendance.find(query)
      .populate("student", "name email profile")
      .populate("course", "title")
      .populate("markedBy", "name")
      .sort({ date: -1, student: 1 });
  } catch (error) {
    console.error("Get attendance by course error:", error.message);
    throw error;
  }
};

/**
 * Get student attendance
 */
export const getStudentAttendance = async (studentId, filters = {}) => {
  try {
    const { courseId, startDate, endDate } = filters;

    const query = { student: studentId };

    if (courseId) query.course = courseId;

    // Date range filter
    if (startDate || endDate) {
      query.date = {};
      if (startDate) {
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        query.date.$gte = start;
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.date.$lte = end;
      }
    }

    return await Attendance.find(query)
      .populate("course", "title")
      .sort({ date: -1 });
  } catch (error) {
    console.error("Get student attendance error:", error.message);
    throw error;
  }
};

/**
 * Get attendance by ID
 */
export const getAttendanceById = async (attendanceId) => {
  try {
    return await Attendance.findById(attendanceId)
      .populate("student", "name email")
      .populate("course", "title")
      .populate("markedBy", "name email");
  } catch (error) {
    console.error("Get attendance by id error:", error.message);
    throw error;
  }
};

/**
 * Update attendance record
 */
export const updateAttendance = async (attendanceId, updates) => {
  try {
    return await Attendance.findByIdAndUpdate(
      attendanceId,
      { $set: updates },
      { new: true, runValidators: true }
    )
      .populate("student", "name email")
      .populate("course", "title")
      .populate("markedBy", "name email");
  } catch (error) {
    console.error("Update attendance error:", error.message);
    throw error;
  }
};

/**
 * Delete attendance record
 */
export const deleteAttendance = async (attendanceId) => {
  try {
    return await Attendance.findByIdAndDelete(attendanceId);
  } catch (error) {
    console.error("Delete attendance error:", error.message);
    throw error;
  }
};

/**
 * Get attendance statistics for a course
 */
export const getAttendanceStats = async (courseId, filters = {}) => {
  try {
    const { startDate, endDate } = filters;

    const dateFilter = {};
    if (startDate || endDate) {
      dateFilter.date = {};
      if (startDate) {
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        dateFilter.date.$gte = start;
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        dateFilter.date.$lte = end;
      }
    }

    // Get all students enrolled in the course
    const course = await Course.findById(courseId).populate("students");
    const totalStudents = course.students.length;

    // Get attendance records
    const records = await Attendance.find({
      course: courseId,
      ...dateFilter,
    });

    // Calculate statistics
    const totalRecords = records.length;
    const presentCount = records.filter(
      (r) => r.status === ATTENDANCE_STATUS.PRESENT
    ).length;
    const absentCount = records.filter(
      (r) => r.status === ATTENDANCE_STATUS.ABSENT
    ).length;
    const lateCount = records.filter(
      (r) => r.status === ATTENDANCE_STATUS.LATE
    ).length;
    const excusedCount = records.filter(
      (r) => r.status === ATTENDANCE_STATUS.EXCUSED
    ).length;

    // Get unique dates
    const uniqueDates = [...new Set(records.map((r) => r.date.toDateString()))];

    // Calculate per student statistics
    const studentStats = await Promise.all(
      course.students.map(async (student) => {
        const studentRecords = records.filter(
          (r) => r.student.toString() === student._id.toString()
        );
        const present = studentRecords.filter(
          (r) => r.status === ATTENDANCE_STATUS.PRESENT
        ).length;
        const late = studentRecords.filter(
          (r) => r.status === ATTENDANCE_STATUS.LATE
        ).length;
        const absent = studentRecords.filter(
          (r) => r.status === ATTENDANCE_STATUS.ABSENT
        ).length;

        return {
          student: {
            id: student._id,
            name: student.name,
            email: student.email,
          },
          present,
          late,
          absent,
          total: studentRecords.length,
          percentage:
            uniqueDates.length > 0
              ? Math.round(((present + late) / uniqueDates.length) * 100)
              : 0,
        };
      })
    );

    return {
      summary: {
        totalClasses: uniqueDates.length,
        totalStudents,
        totalRecords,
        present: presentCount,
        absent: absentCount,
        late: lateCount,
        excused: excusedCount,
        attendanceRate:
          totalRecords > 0
            ? Math.round(((presentCount + lateCount) / totalRecords) * 100)
            : 0,
      },
      studentStats,
    };
  } catch (error) {
    console.error("Get attendance stats error:", error.message);
    throw error;
  }
};

/**
 * Get student attendance summary across all courses
 */
export const getStudentAttendanceSummary = async (studentId) => {
  try {
    // Get all attendance records for the student
    const records = await Attendance.find({ student: studentId }).populate(
      "course",
      "title"
    );

    // Group by course
    const courseMap = new Map();

    records.forEach((record) => {
      const courseId = record.course._id.toString();
      if (!courseMap.has(courseId)) {
        courseMap.set(courseId, {
          course: record.course,
          total: 0,
          present: 0,
          absent: 0,
          late: 0,
          excused: 0,
        });
      }

      const courseData = courseMap.get(courseId);
      courseData.total++;

      switch (record.status) {
        case ATTENDANCE_STATUS.PRESENT:
          courseData.present++;
          break;
        case ATTENDANCE_STATUS.ABSENT:
          courseData.absent++;
          break;
        case ATTENDANCE_STATUS.LATE:
          courseData.late++;
          break;
        case ATTENDANCE_STATUS.EXCUSED:
          courseData.excused++;
          break;
      }
    });

    // Calculate percentages
    const courses = Array.from(courseMap.values()).map((c) => ({
      ...c,
      attendanceRate:
        c.total > 0 ? Math.round(((c.present + c.late) / c.total) * 100) : 0,
    }));

    // Overall statistics
    const totalRecords = records.length;
    const present = records.filter(
      (r) => r.status === ATTENDANCE_STATUS.PRESENT
    ).length;
    const late = records.filter(
      (r) => r.status === ATTENDANCE_STATUS.LATE
    ).length;
    const absent = records.filter(
      (r) => r.status === ATTENDANCE_STATUS.ABSENT
    ).length;

    return {
      overall: {
        total: totalRecords,
        present,
        late,
        absent,
        attendanceRate:
          totalRecords > 0
            ? Math.round(((present + late) / totalRecords) * 100)
            : 0,
      },
      courses,
    };
  } catch (error) {
    console.error("Get student attendance summary error:", error.message);
    throw error;
  }
};
