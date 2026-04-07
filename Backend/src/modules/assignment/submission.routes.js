import express from "express";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import {
  roleMiddleware,
  isInstructor,
  isAdmin,
} from "../../middlewares/role.middleware.js";
import {
  validateBody,
  validateParams,
} from "../../middlewares/validate.middleware.js";
import {
  submitAssignment,
  getSubmissionsByAssignment,
  getMySubmissions,
  gradeSubmission,
  resubmitAssignment,
  getSubmissionById,
} from "./submission.controller.js";
import {
  createSubmissionSchema,
  gradeSubmissionSchema,
  submissionIdSchema,
  assignmentIdSchema,
} from "./submission.validation.js";
import multer from "multer"; // 👈 ADD THIS for file upload

// Configure multer for file uploads
const upload = multer({
  dest: "uploads/",
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

/*
  STUDENT ROUTES
*/

// Student submit assignment (with file upload support)
router.post(
  "/",
  roleMiddleware("student"),
  upload.single("file"), // 👈 ADD file upload middleware
  validateBody(createSubmissionSchema),
  submitAssignment
);

// Student view their own submissions
router.get("/my-submissions", roleMiddleware("student"), getMySubmissions);

// Student resubmit assignment
router.put(
  "/:submissionId/resubmit",
  roleMiddleware("student"),
  validateParams(submissionIdSchema),
  validateBody(createSubmissionSchema),
  resubmitAssignment
);

// Student view specific submission
router.get(
  "/:submissionId",
  validateParams(submissionIdSchema),
  getSubmissionById
);

/*
  INSTRUCTOR ROUTES
*/

// Instructor view submissions for an assignment
router.get(
  "/assignment/:assignmentId",
  isInstructor,
  validateParams(assignmentIdSchema),
  getSubmissionsByAssignment
);

// Instructor grade a submission
router.post(
  "/:submissionId/grade",
  isInstructor,
  validateParams(submissionIdSchema),
  validateBody(gradeSubmissionSchema),
  gradeSubmission
);

export default router;
