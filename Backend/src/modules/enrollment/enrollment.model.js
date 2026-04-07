import mongoose from "mongoose";
import { ENROLLMENT_STATUS } from "../../utils/constants.js";

const enrollmentSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Student ID is required"],
      index: true,
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: [true, "Course ID is required"],
      index: true,
    },
    status: {
      type: String,
      enum: Object.values(ENROLLMENT_STATUS),
      default: ENROLLMENT_STATUS.ACTIVE,
    },
    progress: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    completedLessons: [
      {
        lessonId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Lesson",
        },
        completedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    enrolledAt: {
      type: Date,
      default: Date.now,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    lastAccessedAt: {
      type: Date,
      default: Date.now,
    },
    paymentInfo: {
      amount: {
        type: Number,
        default: 0,
      },
      transactionId: String,
      paymentMethod: String,
      paidAt: Date,
    },
    certificateIssued: {
      type: Boolean,
      default: false,
    },
    certificateUrl: String,
    notes: String,
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Prevent duplicate active enrollment
enrollmentSchema.index(
  { student: 1, course: 1, status: 1 },
  { unique: true, partialFilterExpression: { status: "active" } }
);

// Index for faster queries
enrollmentSchema.index({ student: 1, status: 1 });
enrollmentSchema.index({ course: 1, status: 1 });
enrollmentSchema.index({ enrolledAt: -1 });

// Update progress when lessons are completed
enrollmentSchema.methods.updateProgress = function (totalLessons) {
  const completedCount = this.completedLessons.length;
  this.progress = Math.round((completedCount / totalLessons) * 100);

  // If progress is 100%, mark as completed
  if (this.progress === 100 && this.status === ENROLLMENT_STATUS.ACTIVE) {
    this.status = ENROLLMENT_STATUS.COMPLETED;
    this.completedAt = new Date();
  }

  return this.progress;
};

// Check if enrollment is active
enrollmentSchema.methods.isActive = function () {
  return this.status === ENROLLMENT_STATUS.ACTIVE;
};

// ⚠️ IMPORTANT: NO PRE-HOOK HERE - We'll handle population in the service layer

const Enrollment = mongoose.model("Enrollment", enrollmentSchema);

export default Enrollment;
