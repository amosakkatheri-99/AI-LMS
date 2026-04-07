import mongoose from "mongoose";
import { ASSIGNMENT_STATUS } from "../../utils/constants.js";

const submissionSchema = new mongoose.Schema(
  {
    assignment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Assignment",
      required: [true, "Assignment ID is required"],
      index: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Student ID is required"],
      index: true,
    },
    content: {
      type: String,
      required: [true, "Submission content is required"],
      trim: true,
    },
    attachments: [
      {
        filename: String,
        fileUrl: String,
        fileType: String,
        fileSize: Number,
        uploadedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    grade: {
      type: Number,
      min: [0, "Grade cannot be negative"],
      max: [100, "Grade cannot exceed 100"],
      default: null,
    },
    feedback: {
      text: String,
      givenBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
      givenAt: Date,
    },
    status: {
      type: String,
      enum: Object.values(ASSIGNMENT_STATUS),
      default: ASSIGNMENT_STATUS.SUBMITTED,
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
    gradedAt: Date,
    isLate: {
      type: Boolean,
      default: false,
    },
    attemptNumber: {
      type: Number,
      default: 1,
    },
    previousVersions: [
      {
        content: String,
        attachments: [
          {
            filename: String,
            fileUrl: String,
          },
        ],
        submittedAt: Date,
      },
    ],
    plagiarismScore: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
    isPlagiarized: {
      type: Boolean,
      default: false,
    },
    remarks: String,
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Ensure one submission per student per assignment (for active submissions)
submissionSchema.index(
  { assignment: 1, student: 1, status: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ["submitted", "pending"] },
    },
  }
);

// Indexes for faster queries
submissionSchema.index({ assignment: 1, status: 1 });
submissionSchema.index({ student: 1, createdAt: -1 });
submissionSchema.index({ grade: 1 });

// Method to check if submission can be graded
submissionSchema.methods.canBeGraded = function () {
  return this.status !== ASSIGNMENT_STATUS.GRADED;
};

// Method to update grade
submissionSchema.methods.updateGrade = function (
  grade,
  feedback,
  instructorId
) {
  this.grade = grade;
  this.feedback = {
    text: feedback,
    givenBy: instructorId,
    givenAt: new Date(),
  };
  this.status = ASSIGNMENT_STATUS.GRADED;
  this.gradedAt = new Date();
};

// Method to resubmit (create new version)
submissionSchema.methods.resubmit = function (newContent, newAttachments = []) {
  // Save current version to history
  this.previousVersions.push({
    content: this.content,
    attachments: this.attachments.map((att) => ({
      filename: att.filename,
      fileUrl: att.fileUrl,
    })),
    submittedAt: this.submittedAt,
  });

  // Update with new submission
  this.content = newContent;
  this.attachments = newAttachments;
  this.submittedAt = new Date();
  this.status = ASSIGNMENT_STATUS.SUBMITTED;
  this.grade = null;
  this.feedback = null;
  this.attemptNumber += 1;
};

const Submission = mongoose.model("Submission", submissionSchema);

export default Submission;
