import { z } from "zod";

export const chatMessageSchema = z.object({
  message: z
    .string()
    .min(1, "Message cannot be empty")
    .max(2000, "Message is too long (max 2000 characters)"),
  sessionId: z.string().optional(),
  context: z
    .object({
      courseId: z
        .string()
        .regex(/^[0-9a-fA-F]{24}$/, "Invalid course ID format")
        .optional(),
      assignmentId: z
        .string()
        .regex(/^[0-9a-fA-F]{24}$/, "Invalid assignment ID format")
        .optional(),
    })
    .optional(),
});

export const feedbackSchema = z.object({
  rating: z
    .number()
    .min(1, "Rating must be at least 1")
    .max(5, "Rating cannot exceed 5"),
  comment: z
    .string()
    .max(500, "Feedback comment too long (max 500 characters)")
    .optional(),
});

export const courseQuestionSchema = z.object({
  question: z
    .string()
    .min(1, "Question cannot be empty")
    .max(1000, "Question is too long (max 1000 characters)"),
});
