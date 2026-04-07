import Assignment from "../assignment/assignment.model.js";
import Submission from "../assignment/submission.model.js";
import Attendance from "../attendance/attendance.model.js";
import Enrollment from "../enrollment/enrollment.model.js";
import Course from "../course/course.model.js";
import User from "../user/user.model.js";
import {
  ROLES,
  ATTENDANCE_STATUS,
  ASSIGNMENT_STATUS,
} from "../../utils/constants.js";
import mongoose from "mongoose";

/**
 * Get course analytics
 */
export const getCourseAnalytics = async (courseId, timeframe = "all") => {
  try {
    // Date filtering based on timeframe
    const dateFilter = getDateFilter(timeframe);

    // Get course details
    const course = await Course.findById(courseId).populate(
      "instructor",
      "name email"
    );

    if (!course) {
      throw new Error("Course not found");
    }

    // Enrollment statistics
    const totalEnrollments = await Enrollment.countDocuments({
      course: courseId,
      ...dateFilter,
    });

    const activeEnrollments = await Enrollment.countDocuments({
      course: courseId,
      status: "active",
      ...dateFilter,
    });

    const completedEnrollments = await Enrollment.countDocuments({
      course: courseId,
      status: "completed",
      ...dateFilter,
    });

    // Assignment statistics
    const assignments = await Assignment.find({ course: courseId });
    const totalAssignments = assignments.length;

    // Get submissions for all assignments
    const assignmentIds = assignments.map((a) => a._id);
    const submissions = await Submission.find({
      assignment: { $in: assignmentIds },
    });

    const totalSubmissions = submissions.length;
    const gradedSubmissions = submissions.filter(
      (s) => s.status === ASSIGNMENT_STATUS.GRADED
    ).length;
    const averageGrade =
      submissions.length > 0
        ? submissions.reduce((sum, s) => sum + (s.grade || 0), 0) /
          submissions.length
        : 0;

    // Attendance statistics
    const attendanceRecords = await Attendance.find({
      course: courseId,
      ...dateFilter,
    });

    const presentCount = attendanceRecords.filter(
      (a) => a.status === ATTENDANCE_STATUS.PRESENT
    ).length;

    const lateCount = attendanceRecords.filter(
      (a) => a.status === ATTENDANCE_STATUS.LATE
    ).length;

    const absentCount = attendanceRecords.filter(
      (a) => a.status === ATTENDANCE_STATUS.ABSENT
    ).length;

    const attendancePercentage =
      attendanceRecords.length > 0
        ? ((presentCount + lateCount) / attendanceRecords.length) * 100
        : 0;

    // Get unique dates for class count
    const uniqueDates = [
      ...new Set(
        attendanceRecords.map((r) => r.date.toISOString().split("T")[0])
      ),
    ];

    // Student performance distribution
    const gradeRanges = {
      "90-100": submissions.filter((s) => s.grade >= 90).length,
      "80-89": submissions.filter((s) => s.grade >= 80 && s.grade < 90).length,
      "70-79": submissions.filter((s) => s.grade >= 70 && s.grade < 80).length,
      "60-69": submissions.filter((s) => s.grade >= 60 && s.grade < 70).length,
      "below-60": submissions.filter((s) => s.grade && s.grade < 60).length,
      "not-graded": submissions.filter((s) => !s.grade).length,
    };

    return {
      course: {
        id: course._id,
        title: course.title,
        instructor: course.instructor,
        createdAt: course.createdAt,
        status: course.status,
      },
      enrollments: {
        total: totalEnrollments,
        active: activeEnrollments,
        completed: completedEnrollments,
        completionRate:
          totalEnrollments > 0
            ? (completedEnrollments / totalEnrollments) * 100
            : 0,
      },
      assignments: {
        total: totalAssignments,
        submissions: totalSubmissions,
        graded: gradedSubmissions,
        pendingGrading: totalSubmissions - gradedSubmissions,
        averageGrade: averageGrade.toFixed(2),
        gradeDistribution: gradeRanges,
      },
      attendance: {
        totalClasses: uniqueDates.length,
        totalRecords: attendanceRecords.length,
        present: presentCount,
        late: lateCount,
        absent: absentCount,
        attendanceRate: attendancePercentage.toFixed(2),
      },
    };
  } catch (error) {
    console.error("Course analytics error:", error.message);
    throw error;
  }
};

/**
 * Get student performance analytics
 */
export const getStudentPerformance = async (
  studentId,
  courseId = null,
  timeframe = "all"
) => {
  try {
    const dateFilter = getDateFilter(timeframe);

    // Build query for enrollments
    const enrollmentQuery = { student: studentId };
    if (courseId) enrollmentQuery.course = courseId;

    // Get student's enrollments
    const enrollments = await Enrollment.find(enrollmentQuery).populate(
      "course",
      "title"
    );

    // Get all courses the student is enrolled in
    const courseIds = enrollments.map((e) => e.course._id);

    // Get assignments for these courses
    const assignments = await Assignment.find({
      course: { $in: courseIds },
    });

    // Get student's submissions
    const submissions = await Submission.find({
      student: studentId,
      assignment: { $in: assignments.map((a) => a._id) },
      ...dateFilter,
    }).populate("assignment", "title points");

    // Get attendance records
    const attendance = await Attendance.find({
      student: studentId,
      course: { $in: courseIds },
      ...dateFilter,
    }).populate("course", "title");

    // Calculate course-wise performance
    const coursePerformance = await Promise.all(
      enrollments.map(async (enrollment) => {
        const courseAssignments = assignments.filter(
          (a) => a.course.toString() === enrollment.course._id.toString()
        );

        const courseSubmissions = submissions.filter(
          (s) =>
            s.assignment.course.toString() === enrollment.course._id.toString()
        );

        const courseAttendance = attendance.filter(
          (a) => a.course._id.toString() === enrollment.course._id.toString()
        );

        const totalPoints = courseAssignments.reduce(
          (sum, a) => sum + (a.points || 100),
          0
        );
        const earnedPoints = courseSubmissions.reduce(
          (sum, s) => sum + (s.grade || 0),
          0
        );
        const assignmentScore =
          totalPoints > 0 ? (earnedPoints / totalPoints) * 100 : 0;

        const presentCount = courseAttendance.filter(
          (a) =>
            a.status === ATTENDANCE_STATUS.PRESENT ||
            a.status === ATTENDANCE_STATUS.LATE
        ).length;

        const attendanceRate =
          courseAttendance.length > 0
            ? (presentCount / courseAttendance.length) * 100
            : 0;

        return {
          course: enrollment.course.title,
          enrollmentStatus: enrollment.status,
          progress: enrollment.progress,
          assignments: {
            total: courseAssignments.length,
            submitted: courseSubmissions.length,
            averageGrade:
              courseSubmissions.length > 0
                ? courseSubmissions.reduce(
                    (sum, s) => sum + (s.grade || 0),
                    0
                  ) / courseSubmissions.length
                : 0,
            score: assignmentScore.toFixed(2),
          },
          attendance: {
            total: courseAttendance.length,
            present: presentCount,
            rate: attendanceRate.toFixed(2),
          },
        };
      })
    );

    // Overall statistics
    const totalAssignments = assignments.length;
    const totalSubmissions = submissions.length;
    const overallGrade =
      submissions.length > 0
        ? submissions.reduce((sum, s) => sum + (s.grade || 0), 0) /
          submissions.length
        : 0;

    const totalAttendance = attendance.length;
    const totalPresent = attendance.filter(
      (a) =>
        a.status === ATTENDANCE_STATUS.PRESENT ||
        a.status === ATTENDANCE_STATUS.LATE
    ).length;

    return {
      student: {
        id: studentId,
        totalCourses: enrollments.length,
        completedCourses: enrollments.filter((e) => e.status === "completed")
          .length,
      },
      overall: {
        assignmentsCompleted: totalSubmissions,
        assignmentsTotal: totalAssignments,
        completionRate:
          totalAssignments > 0
            ? (totalSubmissions / totalAssignments) * 100
            : 0,
        averageGrade: overallGrade.toFixed(2),
        attendanceRate:
          totalAttendance > 0 ? (totalPresent / totalAttendance) * 100 : 0,
      },
      coursePerformance,
    };
  } catch (error) {
    console.error("Student performance error:", error.message);
    throw error;
  }
};

/**
 * Get instructor analytics
 */
export const getInstructorAnalytics = async (
  instructorId,
  timeframe = "all"
) => {
  try {
    const dateFilter = getDateFilter(timeframe);

    // Get instructor's courses
    const courses = await Course.find({
      instructor: instructorId,
      ...dateFilter,
    });

    const courseIds = courses.map((c) => c._id);

    // Get enrollments for these courses
    const enrollments = await Enrollment.find({
      course: { $in: courseIds },
      ...dateFilter,
    }).populate("course", "title");

    // Get assignments
    const assignments = await Assignment.find({
      course: { $in: courseIds },
      ...dateFilter,
    });

    // Get submissions for these assignments
    const assignmentIds = assignments.map((a) => a._id);
    const submissions = await Submission.find({
      assignment: { $in: assignmentIds },
      ...dateFilter,
    });

    // Get attendance records
    const attendance = await Attendance.find({
      course: { $in: courseIds },
      ...dateFilter,
    });

    // Course-wise breakdown
    const courseAnalytics = await Promise.all(
      courses.map(async (course) => {
        const courseEnrollments = enrollments.filter(
          (e) => e.course._id.toString() === course._id.toString()
        );

        const courseAssignments = assignments.filter(
          (a) => a.course.toString() === course._id.toString()
        );

        const courseSubmissions = submissions.filter((s) =>
          courseAssignments.some(
            (a) => a._id.toString() === s.assignment.toString()
          )
        );

        const courseAttendance = attendance.filter(
          (a) => a.course.toString() === course._id.toString()
        );

        return {
          course: course.title,
          status: course.status,
          students: courseEnrollments.length,
          assignments: courseAssignments.length,
          submissions: courseSubmissions.length,
          submissionsRate:
            courseAssignments.length > 0 && courseEnrollments.length > 0
              ? (courseSubmissions.length /
                  (courseAssignments.length * courseEnrollments.length)) *
                100
              : 0,
          attendanceRate: calculateAttendanceRate(courseAttendance),
        };
      })
    );

    return {
      instructor: {
        id: instructorId,
        totalCourses: courses.length,
        publishedCourses: courses.filter((c) => c.status === "published")
          .length,
      },
      overview: {
        totalStudents: enrollments.length,
        activeStudents: enrollments.filter((e) => e.status === "active").length,
        totalAssignments: assignments.length,
        totalSubmissions: submissions.length,
        pendingGrading: submissions.filter((s) => !s.grade).length,
        averageAttendance: calculateAverageAttendance(
          attendance,
          courses.length
        ),
      },
      courses: courseAnalytics,
    };
  } catch (error) {
    console.error("Instructor analytics error:", error.message);
    throw error;
  }
};

/**
 * Get admin dashboard analytics
 */
export const getAdminAnalytics = async (timeframe = "all") => {
  try {
    const dateFilter = getDateFilter(timeframe);

    // User statistics
    const [totalStudents, totalInstructors, totalAdmins] = await Promise.all([
      User.countDocuments({ role: ROLES.STUDENT, ...dateFilter }),
      User.countDocuments({ role: ROLES.INSTRUCTOR, ...dateFilter }),
      User.countDocuments({ role: ROLES.ADMIN, ...dateFilter }),
    ]);

    // Course statistics
    const [totalCourses, publishedCourses, draftCourses] = await Promise.all([
      Course.countDocuments({ ...dateFilter }),
      Course.countDocuments({ status: "published", ...dateFilter }),
      Course.countDocuments({ status: "draft", ...dateFilter }),
    ]);

    // Enrollment statistics
    const [totalEnrollments, activeEnrollments, completedEnrollments] =
      await Promise.all([
        Enrollment.countDocuments({ ...dateFilter }),
        Enrollment.countDocuments({ status: "active", ...dateFilter }),
        Enrollment.countDocuments({ status: "completed", ...dateFilter }),
      ]);

    // Assignment statistics
    const [totalAssignments, totalSubmissions, gradedSubmissions] =
      await Promise.all([
        Assignment.countDocuments({ ...dateFilter }),
        Submission.countDocuments({ ...dateFilter }),
        Submission.countDocuments({
          status: ASSIGNMENT_STATUS.GRADED,
          ...dateFilter,
        }),
      ]);

    // Revenue statistics (if you have payments)
    // This would need a Payment model

    // Growth trends (monthly)
    const growthTrends = await getGrowthTrends(timeframe);

    return {
      users: {
        total: totalStudents + totalInstructors + totalAdmins,
        students: totalStudents,
        instructors: totalInstructors,
        admins: totalAdmins,
      },
      courses: {
        total: totalCourses,
        published: publishedCourses,
        draft: draftCourses,
        publicationRate:
          totalCourses > 0 ? (publishedCourses / totalCourses) * 100 : 0,
      },
      enrollments: {
        total: totalEnrollments,
        active: activeEnrollments,
        completed: completedEnrollments,
        completionRate:
          totalEnrollments > 0
            ? (completedEnrollments / totalEnrollments) * 100
            : 0,
      },
      assignments: {
        total: totalAssignments,
        submissions: totalSubmissions,
        graded: gradedSubmissions,
        pendingGrading: totalSubmissions - gradedSubmissions,
      },
      growth: growthTrends,
    };
  } catch (error) {
    console.error("Admin analytics error:", error.message);
    throw error;
  }
};

/**
 * Get assignment analytics
 */
export const getAssignmentAnalytics = async (assignmentId) => {
  try {
    const assignment = await Assignment.findById(assignmentId).populate(
      "course",
      "title"
    );

    if (!assignment) {
      throw new Error("Assignment not found");
    }

    const submissions = await Submission.find({
      assignment: assignmentId,
    }).populate("student", "name email");

    const totalStudents = await Enrollment.countDocuments({
      course: assignment.course._id,
      status: "active",
    });

    const submitted = submissions.length;
    const graded = submissions.filter(
      (s) => s.status === ASSIGNMENT_STATUS.GRADED
    ).length;
    const pending = submitted - graded;
    const notSubmitted = totalStudents - submitted;

    const grades = submissions.filter((s) => s.grade).map((s) => s.grade);
    const averageGrade =
      grades.length > 0
        ? grades.reduce((sum, g) => sum + g, 0) / grades.length
        : 0;

    const highestGrade = grades.length > 0 ? Math.max(...grades) : 0;
    const lowestGrade = grades.length > 0 ? Math.min(...grades) : 0;

    // On-time vs late submissions
    const onTime = submissions.filter((s) => !s.isLate).length;
    const late = submissions.filter((s) => s.isLate).length;

    return {
      assignment: {
        id: assignment._id,
        title: assignment.title,
        course: assignment.course.title,
        dueDate: assignment.dueDate,
        totalPoints: assignment.points || 100,
      },
      submissions: {
        total: totalStudents,
        submitted,
        notSubmitted,
        submissionRate:
          totalStudents > 0 ? (submitted / totalStudents) * 100 : 0,
        onTime,
        late,
      },
      grading: {
        graded,
        pending,
        gradingProgress: submitted > 0 ? (graded / submitted) * 100 : 0,
      },
      grades: {
        average: averageGrade.toFixed(2),
        highest: highestGrade,
        lowest: lowestGrade,
        distribution: {
          "90-100": submissions.filter((s) => s.grade >= 90).length,
          "80-89": submissions.filter((s) => s.grade >= 80 && s.grade < 90)
            .length,
          "70-79": submissions.filter((s) => s.grade >= 70 && s.grade < 80)
            .length,
          "60-69": submissions.filter((s) => s.grade >= 60 && s.grade < 70)
            .length,
          "below-60": submissions.filter((s) => s.grade && s.grade < 60).length,
        },
      },
    };
  } catch (error) {
    console.error("Assignment analytics error:", error.message);
    throw error;
  }
};

/**
 * Get platform overview
 */
export const getPlatformOverview = async () => {
  try {
    const [
      totalUsers,
      totalCourses,
      totalEnrollments,
      totalAssignments,
      totalSubmissions,
      recentActivities,
    ] = await Promise.all([
      User.countDocuments(),
      Course.countDocuments(),
      Enrollment.countDocuments(),
      Assignment.countDocuments(),
      Submission.countDocuments(),
      getRecentActivities(),
    ]);

    return {
      totals: {
        users: totalUsers,
        courses: totalCourses,
        enrollments: totalEnrollments,
        assignments: totalAssignments,
        submissions: totalSubmissions,
      },
      recentActivities: recentActivities.slice(0, 10),
    };
  } catch (error) {
    console.error("Platform overview error:", error.message);
    throw error;
  }
};

/**
 * Get revenue analytics (placeholder - implement when you have payments)
 */
export const getRevenueAnalytics = async (
  startDate,
  endDate,
  instructorId = null
) => {
  // This would be implemented when you add a Payment model
  return {
    message:
      "Revenue analytics will be available after implementing payment system",
    total: 0,
    byInstructor: [],
    byCourse: [],
  };
};

/**
 * Get engagement analytics
 */
export const getEngagementAnalytics = async (
  courseId = null,
  timeframe = "monthly"
) => {
  try {
    const dateFilter = getDateFilter(timeframe);

    const query = courseId ? { course: courseId } : {};

    // Get recent submissions
    const submissions = await Submission.find({
      ...query,
      ...dateFilter,
    }).populate("assignment", "course");

    // Group submissions by day/week
    const submissionsByDate = {};
    submissions.forEach((s) => {
      const date = s.createdAt.toISOString().split("T")[0];
      submissionsByDate[date] = (submissionsByDate[date] || 0) + 1;
    });

    // Get recent logins (if you track this)
    // This would need a LoginHistory model

    return {
      submissions: {
        total: submissions.length,
        trend: submissionsByDate,
      },
      message:
        "More engagement metrics will be available with additional tracking",
    };
  } catch (error) {
    console.error("Engagement analytics error:", error.message);
    throw error;
  }
};

// Helper functions
const getDateFilter = (timeframe) => {
  const now = new Date();
  let startDate;

  switch (timeframe) {
    case "weekly":
      startDate = new Date(now.setDate(now.getDate() - 7));
      break;
    case "monthly":
      startDate = new Date(now.setMonth(now.getMonth() - 1));
      break;
    case "yearly":
      startDate = new Date(now.setFullYear(now.getFullYear() - 1));
      break;
    default:
      return {};
  }

  return { createdAt: { $gte: startDate } };
};

const calculateAttendanceRate = (attendanceRecords) => {
  if (attendanceRecords.length === 0) return 0;

  const present = attendanceRecords.filter(
    (a) =>
      a.status === ATTENDANCE_STATUS.PRESENT ||
      a.status === ATTENDANCE_STATUS.LATE
  ).length;

  return ((present / attendanceRecords.length) * 100).toFixed(2);
};

const calculateAverageAttendance = (attendanceRecords, courseCount) => {
  if (courseCount === 0 || attendanceRecords.length === 0) return 0;

  // Group by course
  const courseAttendance = {};
  attendanceRecords.forEach((record) => {
    const courseId = record.course.toString();
    if (!courseAttendance[courseId]) {
      courseAttendance[courseId] = [];
    }
    courseAttendance[courseId].push(record);
  });

  const rates = Object.values(courseAttendance).map((records) =>
    parseFloat(calculateAttendanceRate(records))
  );

  return (rates.reduce((sum, rate) => sum + rate, 0) / rates.length).toFixed(2);
};

const getRecentActivities = async () => {
  try {
    const [recentEnrollments, recentSubmissions, recentUsers] =
      await Promise.all([
        Enrollment.find()
          .sort({ createdAt: -1 })
          .limit(5)
          .populate("student", "name")
          .populate("course", "title"),
        Submission.find()
          .sort({ createdAt: -1 })
          .limit(5)
          .populate("student", "name")
          .populate("assignment", "title"),
        User.find()
          .sort({ createdAt: -1 })
          .limit(5)
          .select("name role createdAt"),
      ]);

    const activities = [];

    recentEnrollments.forEach((e) => {
      activities.push({
        type: "enrollment",
        description: `${e.student?.name || "A student"} enrolled in ${
          e.course?.title || "a course"
        }`,
        timestamp: e.createdAt,
      });
    });

    recentSubmissions.forEach((s) => {
      activities.push({
        type: "submission",
        description: `${s.student?.name || "A student"} submitted ${
          s.assignment?.title || "an assignment"
        }`,
        timestamp: s.createdAt,
      });
    });

    recentUsers.forEach((u) => {
      activities.push({
        type: "user",
        description: `New ${u.role} joined: ${u.name}`,
        timestamp: u.createdAt,
      });
    });

    return activities.sort((a, b) => b.timestamp - a.timestamp);
  } catch (error) {
    console.error("Get recent activities error:", error.message);
    return [];
  }
};
