import express from "express";
import authRoutes from "../modules/auth/auth.routes.js";
import userRoutes from "../modules/user/user.routes.js";
import courseRoutes from "../modules/course/course.routes.js";
import enrollmentRoutes from "../modules/enrollment/enrollment.routes.js";
import assignmentRoutes from "../modules/assignment/assignment.routes.js";
import attendanceRoutes from "../modules/attendance/attendance.routes.js";
import analyticsRoutes from "../modules/analytics/analytics.routes.js";
import chatbotRoutes from "../modules/chatbot/chatbot.routes.js";
import SubmissionRoutes from "../modules/assignment/submission.routes.js";

// Correct import path (relative to the routes/index.js file)
import aiRoutes from "../modules/ai/ai.routes.js"; // ✅ This is correct
import dashboardRoutes from "../modules/dashboard/dashboard.routes.js";
const router = express.Router();

// API Routes
router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/courses", courseRoutes);
router.use("/enrollments", enrollmentRoutes);
router.use("/assignments", assignmentRoutes);
router.use("/attendance", attendanceRoutes);
router.use("/analytics", analyticsRoutes);
router.use("/chatbot", chatbotRoutes);
router.use("/submissions", SubmissionRoutes);
router.use("/ai", aiRoutes);
router.use("/dashboard", dashboardRoutes);
// API version info
router.get("/", (req, res) => {
  res.json({
    success: true,
    message: "AI-LMS API v1",
    version: "1.0.0",
    endpoints: {
      auth: "/api/v1/auth",
      users: "/api/v1/users",
      courses: "/api/v1/courses",
      enrollments: "/api/v1/enrollments",
      assignments: "/api/v1/assignments",
      Submission: "/api/v1/submissions",
      attendance: "/api/v1/attendance",
      analytics: "/api/v1/analytics",
      chatbot: "/api/v1/chatbot",
      ai: "/api/v1/ai",
      dashboard: "/api/v1/dashboard",
    },
  });
});

export default router;
