import { z } from "zod";
import { ASSIGNMENT_STATUS } from "../../utils/constants.js";

export const submissionIdSchema = z.object({
  submissionId: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid submission ID format"),
});

export const assignmentIdSchema = z.object({
  assignmentId: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid assignment ID format"),
});

const attachmentSchema = z.object({
  filename: z.string(),
  fileUrl: z.string().url(),
  fileType: z.string(),
  fileSize: z.number().optional(),
});

export const createSubmissionSchema = z
  .object({
    assignmentId: z
      .string()
      .regex(/^[0-9a-fA-F]{24}$/, "Invalid assignment ID format"),
    content: z
      .string()
      .min(1, "Content is required") // Changed from min 10 to min 1
      .max(5000, "Content cannot exceed 5000 characters")
      .optional(), // Made optional for file uploads
    attachments: z.array(attachmentSchema).optional(),
  })
  .refine(
    (data) => {
      // Allow either content OR attachments (for file uploads)
      return data.content || (data.attachments && data.attachments.length > 0);
    },
    {
      message: "Either content or attachments must be provided",
      path: ["content"],
    }
  );

export const gradeSubmissionSchema = z.object({
  grade: z
    .number()
    .min(0, "Grade cannot be negative")
    .max(100, "Grade cannot exceed 100"),
  feedback: z
    .string()
    .min(5, "Feedback must be at least 5 characters")
    .max(500, "Feedback cannot exceed 500 characters")
    .optional(),
});

export const submissionQuerySchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  assignmentId: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid assignment ID format")
    .optional(),
  status: z.enum(Object.values(ASSIGNMENT_STATUS)).optional(),
});
