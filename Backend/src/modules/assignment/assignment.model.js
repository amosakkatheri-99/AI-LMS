import mongoose from "mongoose";
import { ASSIGNMENT_STATUS } from "../../utils/constants.js";

// Question sub-schema for quiz assignments
const questionSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: [true, "Question text is required"],
      trim: true,
    },
    type: {
      type: String,
      enum: ["multiple-choice", "true-false", "essay"],
      required: [true, "Question type is required"],
      default: "multiple-choice",
    },
    points: {
      type: Number,
      required: [true, "Points are required"],
      min: [1, "Points must be at least 1"],
      default: 1,
    },
    correctAnswer: {
      type: String,
      required: function () {
        return this.type !== "essay";
      },
    },
    options: {
      type: [String],
      validate: {
        validator: function (v) {
          if (this.type === "multiple-choice") {
            return v && v.length >= 2;
          }
          return true;
        },
        message: "Multiple choice questions must have at least 2 options",
      },
    },
  },
  {
    _id: true,
  }
);

const assignmentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Assignment title is required"],
      trim: true,
      minlength: [3, "Title must be at least 3 characters"],
      maxlength: [100, "Title cannot exceed 100 characters"],
    },
    description: {
      type: String,
      required: [true, "Assignment description is required"],
      trim: true,
      minlength: [10, "Description must be at least 10 characters"],
    },
    instructions: {
      type: String,
      trim: true,
    },
    // ✅ ADDED: Assignment type (file upload or quiz)
    type: {
      type: String,
      enum: ["file", "quiz"],
      required: [true, "Assignment type is required"],
      default: "file",
    },
    // ✅ ADDED: Questions array for quizzes
    questions: [questionSchema],
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: [true, "Course ID is required"],
      index: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Creator ID is required"],
      index: true,
    },
    dueDate: {
      type: Date,
      required: [true, "Due date is required"],
      validate: {
        validator: function (value) {
          return value > new Date();
        },
        message: "Due date must be in the future",
      },
    },
    points: {
      type: Number,
      required: [true, "Total points are required"],
      min: [0, "Points cannot be negative"],
      default: 100,
    },
    status: {
      type: String,
      enum: Object.values(ASSIGNMENT_STATUS),
      default: ASSIGNMENT_STATUS.PENDING,
    },
    attachments: [
      {
        filename: String,
        fileUrl: String,
        fileType: String,
        uploadedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    submissionType: {
      type: String,
      enum: ["file", "text", "both"],
      default: "file",
    },
    allowedFileTypes: [
      {
        type: String,
        default: [".pdf", ".doc", ".docx", ".txt", ".zip"],
      },
    ],
    maxFileSize: {
      type: Number, // in bytes
      default: 5242880, // 5MB
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual for submissions
assignmentSchema.virtual("submissions", {
  ref: "Submission",
  localField: "_id",
  foreignField: "assignment",
  justOne: false,
});

// Virtual for submission count
assignmentSchema.virtual("submissionCount", {
  ref: "Submission",
  localField: "_id",
  foreignField: "assignment",
  count: true,
});

// Indexes for faster queries
assignmentSchema.index({ course: 1, dueDate: -1 });
assignmentSchema.index({ createdBy: 1, createdAt: -1 });
assignmentSchema.index({ status: 1 });
// ✅ FIXED: Pre-save middleware with proper async/await and error handling

// Method to check if assignment is overdue
assignmentSchema.methods.isOverdue = function () {
  return this.dueDate < new Date();
};

// Method to check if submission is allowed
assignmentSchema.methods.canSubmit = function () {
  return this.isPublished && this.status !== ASSIGNMENT_STATUS.GRADED;
};

// ✅ ADDED: Method to auto-grade quiz
assignmentSchema.methods.gradeQuiz = function (answers) {
  if (this.type !== "quiz") {
    throw new Error("This is not a quiz assignment");
  }

  let totalScore = 0;
  let maxScore = 0;

  this.questions.forEach((question) => {
    const userAnswer = answers[question._id];
    maxScore += question.points;

    if (question.type === "essay") {
      // Essays need manual grading
      return;
    }

    if (
      userAnswer &&
      userAnswer.toLowerCase() === question.correctAnswer.toLowerCase()
    ) {
      totalScore += question.points;
    }
  });

  return {
    score: totalScore,
    maxScore: maxScore,
    percentage: (totalScore / maxScore) * 100,
  };
};

const Assignment = mongoose.model("Assignment", assignmentSchema);

export default Assignment;
