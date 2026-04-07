import mongoose from "mongoose";
import { ROLES, USER_STATUS } from "../../utils/constants.js";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [50, "Name cannot exceed 50 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        "Please enter a valid email",
      ],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      select: false,
    },
    role: {
      type: String,
      enum: Object.values(ROLES),
      default: ROLES.STUDENT,
    },
    status: {
      type: String,
      enum: Object.values(USER_STATUS),
      default: USER_STATUS.ACTIVE,
    },
    profile: {
      avatar: { type: String, default: null },
      phone: { type: String, default: null },
      address: { type: String, default: null },
      bio: { type: String, maxlength: 500, default: null },
      dateOfBirth: { type: Date, default: null },
    },
    lastLogin: { type: Date, default: null },
    isEmailVerified: { type: Boolean, default: false },
    emailVerificationToken: { type: String, select: false },
    passwordResetToken: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual for student's enrollments
userSchema.virtual("enrollments", {
  ref: "Enrollment",
  localField: "_id",
  foreignField: "student",
  justOne: false,
});

// Virtual for instructor's courses
userSchema.virtual("courses", {
  ref: "Course",
  localField: "_id",
  foreignField: "instructor",
  justOne: false,
});

// Indexes for faster queries
userSchema.index({ role: 1 });
userSchema.index({ status: 1 });
userSchema.index({ role: 1, status: 1 });

// FIXED: Pre-save middleware - removed async, added next parameter
// Pre-save middleware to ensure data consistency
// Pre-save middleware to ensure data consistency
userSchema.pre("save", function () {
  // Ensure name is properly capitalized (optional)
  if (this.isModified("name")) {
    this.name = this.name
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");
  }
});

// Method to check if user is active
userSchema.methods.isActive = function () {
  return this.status === USER_STATUS.ACTIVE;
};

// Method to get public profile (remove sensitive info)
userSchema.methods.getPublicProfile = function () {
  const userObject = this.toObject();
  delete userObject.password;
  delete userObject.emailVerificationToken;
  delete userObject.passwordResetToken;
  delete userObject.passwordResetExpires;
  return userObject;
};

const User = mongoose.model("User", userSchema);

export default User;
