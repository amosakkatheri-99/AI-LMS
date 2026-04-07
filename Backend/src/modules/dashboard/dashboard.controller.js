import User from "../user/user.model.js";
import Course from "../course/course.model.js";
import Enrollment from "../enrollment/enrollment.model.js";

// Get dashboard stats from real MongoDB data
export const getDashboardStats = async (req, res) => {
  try {
    // Total students (users with role = student)
    const totalStudents = await User.countDocuments({ role: "student" });

    // Students joined this month
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    const studentsThisMonth = await User.countDocuments({
      role: "student",
      createdAt: { $gte: startOfMonth },
    });

    // Students joined last month
    const startOfLastMonth = new Date();
    startOfLastMonth.setMonth(startOfLastMonth.getMonth() - 1);
    startOfLastMonth.setDate(1);
    startOfLastMonth.setHours(0, 0, 0, 0);
    const endOfLastMonth = new Date();
    endOfLastMonth.setDate(0);
    endOfLastMonth.setHours(23, 59, 59, 999);
    const studentsLastMonth = await User.countDocuments({
      role: "student",
      createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth },
    });

    const studentsChange =
      studentsLastMonth > 0
        ? Math.round(
            ((studentsThisMonth - studentsLastMonth) / studentsLastMonth) * 100
          )
        : 0;

    // Active courses (published)
    const activeCourses = await Course.countDocuments({ status: "published" });
    const draftCourses = await Course.countDocuments({ status: "draft" });

    // Courses last month
    const coursesLastMonth = await Course.countDocuments({
      createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth },
    });
    const coursesThisMonth = await Course.countDocuments({
      createdAt: { $gte: startOfMonth },
    });
    const coursesChange =
      coursesLastMonth > 0
        ? Math.round(
            ((coursesThisMonth - coursesLastMonth) / coursesLastMonth) * 100
          )
        : 0;

    // Average completion rate
    const enrollments = await Enrollment.find({});
    let totalProgress = 0;
    enrollments.forEach((e) => (totalProgress += e.progress || 0));
    const avgCompletionRate =
      enrollments.length > 0
        ? Math.round(totalProgress / enrollments.length)
        : 0;

    // Completion rate change
    const enrollmentsLastMonth = await Enrollment.find({
      enrolledAt: { $gte: startOfLastMonth, $lte: endOfLastMonth },
    });
    const enrollmentsThisMonth = await Enrollment.find({
      enrolledAt: { $gte: startOfMonth },
    });

    let avgCompletionLastMonth = 0;
    if (enrollmentsLastMonth.length > 0) {
      let total = 0;
      enrollmentsLastMonth.forEach((e) => (total += e.progress || 0));
      avgCompletionLastMonth = Math.round(total / enrollmentsLastMonth.length);
    }

    let avgCompletionThisMonth = 0;
    if (enrollmentsThisMonth.length > 0) {
      let total = 0;
      enrollmentsThisMonth.forEach((e) => (total += e.progress || 0));
      avgCompletionThisMonth = Math.round(total / enrollmentsThisMonth.length);
    }

    const completionChange =
      avgCompletionLastMonth > 0
        ? Math.round(
            ((avgCompletionThisMonth - avgCompletionLastMonth) /
              avgCompletionLastMonth) *
              100
          )
        : 0;

    const completionStatus =
      avgCompletionRate > 70 ? "Above average" : "Average";

    // Learning hours (estimate based on progress)
    let totalLearningHours = 0;
    enrollments.forEach((e) => {
      totalLearningHours += ((e.progress || 0) / 100) * 0.5;
    });
    const learningHours = Math.round(totalLearningHours * 10) / 10;

    // Learning hours change
    let learningHoursThisMonth = 0;
    enrollmentsThisMonth.forEach((e) => {
      learningHoursThisMonth += ((e.progress || 0) / 100) * 0.5;
    });
    learningHoursThisMonth = Math.round(learningHoursThisMonth * 10) / 10;

    let learningHoursLastMonth = 0;
    enrollmentsLastMonth.forEach((e) => {
      learningHoursLastMonth += ((e.progress || 0) / 100) * 0.5;
    });
    learningHoursLastMonth = Math.round(learningHoursLastMonth * 10) / 10;

    const hoursChange =
      learningHoursLastMonth > 0
        ? Math.round(
            ((learningHoursThisMonth - learningHoursLastMonth) /
              learningHoursLastMonth) *
              100
          )
        : 0;

    res.json({
      totalStudents: totalStudents || 0,
      studentsChange: studentsChange,
      studentsThisMonth: studentsThisMonth || 0,
      activeCourses: activeCourses || 0,
      coursesChange: coursesChange,
      draftCourses: draftCourses || 0,
      completionRate: avgCompletionRate,
      completionChange: completionChange,
      completionStatus: completionStatus,
      learningHours: learningHours,
      hoursChange: hoursChange,
      hoursPeriod: "This month",
    });
  } catch (error) {
    console.error("Error in getDashboardStats:", error);
    res.status(500).json({ error: error.message });
  }
};

// Get enrollment trends
export const getEnrollmentTrends = async (req, res) => {
  const { range = "month" } = req.query;

  try {
    let matchStage = {};

    if (range === "week") {
      matchStage = {
        enrolledAt: {
          $gte: new Date(new Date().setDate(new Date().getDate() - 7)),
        },
      };
    } else if (range === "month") {
      matchStage = {
        enrolledAt: {
          $gte: new Date(new Date().setMonth(new Date().getMonth() - 6)),
        },
      };
    }

    const enrollments = await Enrollment.find(matchStage);

    const trends = {};

    enrollments.forEach((enrollment) => {
      const date = new Date(enrollment.enrolledAt);
      let key;

      if (range === "week") {
        key = date.toISOString().split("T")[0];
      } else if (range === "month") {
        key = date.toLocaleString("default", { month: "short" });
      } else {
        key = date.getFullYear().toString();
      }

      if (!trends[key]) {
        trends[key] = { students: 0, completion: 0 };
      }
      trends[key].students++;

      if (enrollment.progress === 100) {
        trends[key].completion++;
      }
    });

    const result = Object.keys(trends)
      .map((key) => ({
        month: key,
        students: trends[key].students,
        completion: trends[key].completion,
      }))
      .sort((a, b) => {
        if (range === "month") {
          const months = [
            "Jan",
            "Feb",
            "Mar",
            "Apr",
            "May",
            "Jun",
            "Jul",
            "Aug",
            "Sep",
            "Oct",
            "Nov",
            "Dec",
          ];
          return months.indexOf(a.month) - months.indexOf(b.month);
        }
        return a.month.localeCompare(b.month);
      });

    res.json(result);
  } catch (error) {
    console.error("Error in getEnrollmentTrends:", error);
    res.status(500).json({ error: error.message });
  }
};

// Get course performance
export const getCoursePerformance = async (req, res) => {
  const { filter = "all" } = req.query;

  try {
    let query = {};
    if (filter === "active") {
      query.status = "published";
    } else if (filter === "draft") {
      query.status = "draft";
    }

    const courses = await Course.find(query);

    const result = await Promise.all(
      courses.map(async (course) => {
        const enrollments = await Enrollment.find({ course: course._id });

        const totalStudents = enrollments.length;
        let totalProgress = 0;
        enrollments.forEach((e) => (totalProgress += e.progress || 0));
        const avgCompletion =
          totalStudents > 0 ? Math.round(totalProgress / totalStudents) : 0;

        // Engagement based on last access (last 7 days)
        let engagement = 70;
        const recentAccess = enrollments.filter((e) => {
          const lastAccess = new Date(e.lastAccessedAt);
          const daysSinceAccess =
            (new Date() - lastAccess) / (1000 * 60 * 60 * 24);
          return daysSinceAccess <= 7;
        });
        engagement =
          totalStudents > 0
            ? Math.round((recentAccess.length / totalStudents) * 100)
            : 70;

        return {
          name: course.title,
          students: totalStudents,
          completion: avgCompletion,
          rating: course.rating || 4.5,
          engagement: engagement,
          status: course.status === "published" ? "Active" : "In Progress",
        };
      })
    );

    res.json(result);
  } catch (error) {
    console.error("Error in getCoursePerformance:", error);
    res.status(500).json({ error: error.message });
  }
};

// Get course categories
export const getCourseCategories = async (req, res) => {
  try {
    const categories = await Course.aggregate([
      { $group: { _id: "$category", value: { $sum: 1 } } },
      { $project: { name: "$_id", value: 1, _id: 0 } },
    ]);

    const colors = [
      "#3B82F6",
      "#10B981",
      "#F59E0B",
      "#EF4444",
      "#8B5CF6",
      "#EC4899",
    ];
    const result = categories.map((cat, idx) => ({
      ...cat,
      color: colors[idx % colors.length],
    }));

    res.json(result);
  } catch (error) {
    console.error("Error in getCourseCategories:", error);
    res.status(500).json({ error: error.message });
  }
};

// Get weekly activity
export const getWeeklyActivity = async (req, res) => {
  try {
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const result = [];

    for (let i = 0; i < 7; i++) {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      const dayName = date.toLocaleString("default", { weekday: "short" });

      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      const accessed = await Enrollment.countDocuments({
        lastAccessedAt: { $gte: startOfDay, $lte: endOfDay },
      });

      const hours = Math.round(accessed * 0.5 * 10) / 10;

      result.push({
        day: dayName,
        hours: hours,
        assignments: Math.floor(accessed * 0.3),
      });
    }

    res.json(result);
  } catch (error) {
    console.error("Error in getWeeklyActivity:", error);
    res.status(500).json({ error: error.message });
  }
};

// Get recent activities
export const getRecentActivities = async (req, res) => {
  const { limit = 5 } = req.query;

  try {
    const recentEnrollments = await Enrollment.find({})
      .sort({ lastAccessedAt: -1 })
      .limit(parseInt(limit))
      .populate("student", "name profile.avatar")
      .populate("course", "title");

    const activities = recentEnrollments.map((enrollment) => {
      const student = enrollment.student;
      const course = enrollment.course;

      let action = "accessed";
      if (enrollment.progress === 100) {
        action = "completed";
      } else if (enrollment.completedLessons?.length > 0) {
        action = "completed lessons in";
      } else if (
        new Date(enrollment.enrolledAt).toDateString() ===
        new Date().toDateString()
      ) {
        action = "enrolled in";
      }

      return {
        id: enrollment._id,
        user: student?.name || "Unknown User",
        avatar:
          student?.profile?.avatar ||
          `https://ui-avatars.com/api/?name=${encodeURIComponent(
            student?.name || "User"
          )}&background=3B82F6&color=fff`,
        action: action,
        course: course?.title || "Unknown Course",
        time: getTimeAgo(enrollment.lastAccessedAt),
      };
    });

    res.json(activities);
  } catch (error) {
    console.error("Error in getRecentActivities:", error);
    res.json([]);
  }
};

// Helper function
function getTimeAgo(date) {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);

  const intervals = {
    year: 31536000,
    month: 2592000,
    week: 604800,
    day: 86400,
    hour: 3600,
    minute: 60,
  };

  for (const [unit, secondsInUnit] of Object.entries(intervals)) {
    const interval = Math.floor(seconds / secondsInUnit);
    if (interval >= 1) {
      return `${interval} ${unit}${interval === 1 ? "" : "s"} ago`;
    }
  }

  return "Just now";
}
