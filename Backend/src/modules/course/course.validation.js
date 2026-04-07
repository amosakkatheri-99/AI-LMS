import { z } from "zod";
import { DIFFICULTY_LEVELS } from "../../utils/constants.js";

// Helper to transform string to array
const stringToArray = z.string().transform((str) => {
  if (!str) return [];
  try {
    return JSON.parse(str);
  } catch {
    return str
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
});

// Helper to transform string to boolean
const stringToBoolean = z.string().transform((str) => {
  if (str === "true" || str === "1") return true;
  if (str === "false" || str === "0") return false;
  return false;
});

export const createCourseSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters").max(100),
  description: z.string().min(20, "Description must be at least 20 characters"),
  shortDescription: z.string().max(200).optional().nullable(),
  category: z.string().min(1, "Category is required"),
  level: z
    .enum(Object.values(DIFFICULTY_LEVELS))
    .optional()
    .default(DIFFICULTY_LEVELS.BEGINNER),
  duration: z.string().min(1, "Duration is required"),
  price: z
    .union([
      z.number(),
      z.string().transform((val) => {
        const parsed = parseFloat(val);
        return isNaN(parsed) ? 0 : parsed;
      }),
    ])
    .optional()
    .default(0),
  language: z.string().optional().default("English"),

  // Boolean field
  isPublished: z
    .union([
      z.boolean(),
      z.string().transform((val) => val === "true" || val === "1"),
    ])
    .optional()
    .default(false),

  // Array fields that can be strings or arrays
  learningObjectives: z
    .union([
      z.array(z.string()),
      z.string().transform((str) => {
        if (!str) return [];
        try {
          return JSON.parse(str);
        } catch {
          return str
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
        }
      }),
    ])
    .optional()
    .default([]),

  prerequisites: z
    .union([
      z.array(z.string()),
      z.string().transform((str) => {
        if (!str) return [];
        try {
          return JSON.parse(str);
        } catch {
          return str
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
        }
      }),
    ])
    .optional()
    .default([]),

  tags: z
    .union([
      z.array(z.string()),
      z.string().transform((str) => {
        if (!str) return [];
        try {
          return JSON.parse(str);
        } catch {
          return str
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
        }
      }),
    ])
    .optional()
    .default([]),

  // YouTube fields
  videoSource: z.enum(["upload", "youtube"]).optional().default("upload"),
  youtubePlaylistId: z.string().optional().nullable(),
  youtubeVideoIds: z
    .union([
      z.array(z.string()),
      z.string().transform((str) => {
        if (!str) return [];
        try {
          return JSON.parse(str);
        } catch {
          return str
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
        }
      }),
    ])
    .optional()
    .default([]),

  // Instructor will be added from req.user
  instructor: z.any().optional(),
});

export const updateCourseSchema = createCourseSchema.partial();
