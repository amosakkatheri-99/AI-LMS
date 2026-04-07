import { z } from "zod";
import { ROLES, USER_STATUS } from "../../utils/constants.js";

export const userIdSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid user ID format"),
});

// Schema for updating user profile (flat fields)
export const updateUserSchema = z
  .object({
    name: z
      .string()
      .min(2, "Name must be at least 2 characters")
      .max(50, "Name must be less than 50 characters")
      .optional(),
    email: z
      .string()
      .email("Please enter a valid email address")
      .toLowerCase()
      .optional(),
    phone: z.string().optional().nullable(),
    address: z.string().optional().nullable(),
    bio: z
      .string()
      .max(500, "Bio must be less than 500 characters")
      .optional()
      .nullable(),
    dateOfBirth: z.string().optional().nullable(),
    // Also accept nested profile object (for backward compatibility)
    profile: z
      .object({
        avatar: z.string().url().optional().nullable(),
        phone: z.string().optional().nullable(),
        address: z.string().optional().nullable(),
        bio: z.string().max(500).optional().nullable(),
        dateOfBirth: z.string().optional().nullable(),
      })
      .optional(),
  })
  .passthrough(); // Allow additional fields

// ✅ ADD THIS - Schema for updating user status
export const updateStatusSchema = z.object({
  status: z.enum(Object.values(USER_STATUS), {
    errorMap: () => ({
      message: `Status must be one of: ${Object.values(USER_STATUS).join(
        ", "
      )}`,
    }),
  }),
});

// Schema for query parameters when listing users
export const userQuerySchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  search: z.string().optional(),
  role: z.enum(Object.values(ROLES)).optional(),
  status: z.enum(Object.values(USER_STATUS)).optional(),
});
