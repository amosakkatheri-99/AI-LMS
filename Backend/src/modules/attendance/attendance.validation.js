import { z } from "zod";
import { ATTENDANCE_STATUS } from "../../utils/constants.js";

export const attendanceIdSchema = z.object({
  attendanceId: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid attendance ID format"),
});

export const courseIdSchema = z.object({
  courseId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid course ID format"),
});

export const markAttendanceSchema = z.object({
  course: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid course ID format"),
  student: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid student ID format"),
  date: z.string().datetime().optional(),
  status: z
    .enum(Object.values(ATTENDANCE_STATUS))
    .default(ATTENDANCE_STATUS.PRESENT),
  notes: z.string().max(500).optional(),
  location: z
    .object({
      type: z.enum(["online", "offline"]).optional(),
      ip: z.string().optional(), // Simple fix - just accept any string
      coordinates: z
        .object({
          latitude: z.number(),
          longitude: z.number(),
        })
        .optional(),
    })
    .optional(),
  isLate: z.boolean().optional(),
  lateMinutes: z.number().min(0).optional(),
});

const attendanceRecordSchema = z.object({
  studentId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid student ID format"),
  status: z.enum(Object.values(ATTENDANCE_STATUS)),
  notes: z.string().max(500).optional(),
  isLate: z.boolean().optional(),
  lateMinutes: z.number().min(0).optional(),
});

export const bulkAttendanceSchema = z.object({
  course: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid course ID format"),
  date: z.string().datetime(),
  attendanceRecords: z
    .array(attendanceRecordSchema)
    .min(1, "At least one attendance record is required"),
});

export const updateAttendanceSchema = z.object({
  status: z.enum(Object.values(ATTENDANCE_STATUS)).optional(),
  notes: z.string().max(500).optional(),
  isLate: z.boolean().optional(),
  lateMinutes: z.number().min(0).optional(),
});

export const attendanceQuerySchema = z.object({
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  studentId: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid student ID format")
    .optional(),
  status: z.enum(Object.values(ATTENDANCE_STATUS)).optional(),
});
