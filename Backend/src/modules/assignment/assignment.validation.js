import { z } from "zod";
import { ASSIGNMENT_STATUS } from "../../utils/constants.js";

export const assignmentIdSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid assignment ID format"),
});

export const courseIdSchema = z.object({
  courseId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid course ID format"),
});

export const createAssignmentSchema = z.object({
  title: z
    .string()
    .min(3, "Title must be at least 3 characters")
    .max(100, "Title cannot exceed 100 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  instructions: z.string().optional(),
  course: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid course ID format"),
  dueDate: z
    .string()
    .datetime("Invalid date format")
    .refine((date) => new Date(date) > new Date(), {
      message: "Due date must be in the future",
    }),
  points: z
    .number()
    .min(0, "Points cannot be negative")
    .max(1000, "Points cannot exceed 1000")
    .optional()
    .default(100),
  submissionType: z.enum(["file", "text", "both"]).optional(),
  allowedFileTypes: z.array(z.string()).optional(),
  maxFileSize: z.number().optional(),
});

export const updateAssignmentSchema = createAssignmentSchema.partial();

export const assignmentQuerySchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  courseId: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid course ID format")
    .optional(),
  status: z.enum(Object.values(ASSIGNMENT_STATUS)).optional(),
});
