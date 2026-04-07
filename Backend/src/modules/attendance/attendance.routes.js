import express from "express";
import {
  getMyAttendance,
  getInstructorAttendance,
  markAttendance,
  getAttendanceStats,
  getAllAttendance,
} from "./attendance.controller.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { roleMiddleware } from "../../middlewares/role.middleware.js";
import Attendance from "./attendance.model.js";

const router = express.Router();

console.log("🚀 Attendance routes loading...");

// Test route (no auth)
router.get("/test", (req, res) => {
  console.log("✅ Test route hit!");
  res.json({ success: true, message: "Attendance routes are working!" });
});

// All routes after this require authentication
router.use(authMiddleware);

// MARK ATTENDANCE ROUTE - Fixed to use authMiddleware and roleMiddleware
router.post(
  "/mark",
  roleMiddleware("instructor", "admin"), // Changed from auth,authorize to roleMiddleware
  async (req, res) => {
    try {
      console.log("📞 POST /mark route called");
      console.log("Request body:", req.body);

      const { courseId, date, records } = req.body;

      // Validate required fields
      if (!courseId || !date || !records || !Array.isArray(records)) {
        return res.status(400).json({
          success: false,
          message: "Course ID, date, and records array are required",
        });
      }

      // Process each attendance record
      const attendanceRecords = [];

      for (const record of records) {
        const { studentId, status, notes } = record;

        // Check if attendance already exists for this student, course, and date
        let attendance = await Attendance.findOne({
          student: studentId,
          course: courseId,
          date: new Date(date),
        });

        if (attendance) {
          // Update existing record
          attendance.status = status;
          attendance.notes = notes || attendance.notes;
          attendance.updatedBy = req.user._id;
          await attendance.save();
          attendanceRecords.push(attendance);
        } else {
          // Create new record
          const newAttendance = new Attendance({
            student: studentId,
            course: courseId,
            date: new Date(date),
            status,
            notes: notes || "",
            markedBy: req.user._id,
          });
          await newAttendance.save();
          attendanceRecords.push(newAttendance);
        }
      }

      console.log(`✅ Saved ${attendanceRecords.length} attendance records`);

      return res.status(200).json({
        success: true,
        message: `Attendance marked for ${attendanceRecords.length} students`,
        data: attendanceRecords,
      });
    } catch (error) {
      console.error("❌ Error marking attendance:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to mark attendance",
        error: error.message,
      });
    }
  }
);

// Get my attendance (for students)
router.get("/my", roleMiddleware("student"), getMyAttendance);

// Get attendance for instructor's courses
router.get(
  "/instructor",
  roleMiddleware("instructor", "admin"),
  getInstructorAttendance
);

// Get attendance statistics
router.get("/stats", getAttendanceStats);

// Get all attendance (admin only)
router.get("/all", roleMiddleware("admin"), getAllAttendance);

// Get single attendance record by ID
router.get("/:id", async (req, res) => {
  console.log(`📊 Get attendance by ID route hit for ID: ${req.params.id}`);
  try {
    const attendance = await Attendance.findById(req.params.id)
      .populate("student", "name email")
      .populate("course", "title")
      .populate("markedBy", "name");

    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: "Attendance record not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: attendance,
    });
  } catch (error) {
    console.error("Error in /:id route:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Root route
router.get("/", async (req, res, next) => {
  console.log("📊 Root attendance route hit!");
  try {
    const { date, range, courseId } = req.query;

    const modifiedReq = {
      ...req,
      query: { date, range, courseId },
    };

    if (req.user.role === "student") {
      return getMyAttendance(modifiedReq, res, next);
    } else if (req.user.role === "instructor") {
      return getInstructorAttendance(modifiedReq, res, next);
    } else {
      return getAllAttendance(modifiedReq, res, next);
    }
  } catch (error) {
    console.error("Error in root route:", error);
    next(error);
  }
});

console.log("✅ Attendance routes registered");

export default router;
