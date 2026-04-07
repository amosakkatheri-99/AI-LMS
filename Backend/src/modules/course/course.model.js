// backend/src/modules/course/course.model.js
import mongoose from "mongoose";
import { COURSE_STATUS, DIFFICULTY_LEVELS } from "../../utils/constants.js";

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Course title is required"],
      trim: true,
      minlength: [5, "Title must be at least 5 characters"],
      maxlength: [100, "Title cannot exceed 100 characters"],
    },
    slug: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Course description is required"],
      minlength: [20, "Description must be at least 20 characters"],
    },
    shortDescription: {
      type: String,
      maxlength: [200, "Short description cannot exceed 200 characters"],
    },
    category: {
      type: String,
      required: [true, "Course category is required"],
    },
    level: {
      type: String,
      enum: Object.values(DIFFICULTY_LEVELS),
      default: DIFFICULTY_LEVELS.BEGINNER,
    },
    duration: {
      type: String,
      required: [true, "Course duration is required"],
    },
    price: {
      type: Number,
      default: 0,
      min: 0,
    },
    originalPrice: {
      type: Number,
      min: 0,
    },
    language: {
      type: String,
      default: "English",
    },
    thumbnail: {
      type: String,
      default: null,
    },
    youtubePlaylistId: {
      type: String,
      default: null,
    },
    youtubeVideoIds: [
      {
        type: String,
      },
    ],
    videoSource: {
      type: String,
      enum: ["upload", "youtube"],
      default: "upload",
    },
    instructor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    students: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    enrolledCount: {
      type: Number,
      default: 0,
    },
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },
    totalReviews: {
      type: Number,
      default: 0,
    },
    learningObjectives: [
      {
        type: String,
      },
    ],
    prerequisites: [
      {
        type: String,
      },
    ],
    tags: [
      {
        type: String,
      },
    ],
    status: {
      type: String,
      enum: Object.values(COURSE_STATUS),
      default: COURSE_STATUS.DRAFT,
    },
    totalLessons: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// 🔹 FIXED: Pre-save middleware to generate slug (without using next parameter)
courseSchema.pre("save", async function () {
  // Only generate slug if title is modified or slug doesn't exist
  if (!this.isModified("title") && this.slug) return;

  // Generate slug from title
  let slug = this.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  // If slug is empty (e.g., title was only special characters)
  if (!slug) {
    slug = `course-${this._id || Date.now()}`;
  }

  // Check if slug already exists
  const existingCourse = await this.constructor.findOne({ slug });
  if (
    existingCourse &&
    existingCourse._id.toString() !== this._id?.toString()
  ) {
    // Append a number to make it unique
    let counter = 1;
    let uniqueSlug = `${slug}-${counter}`;
    while (await this.constructor.findOne({ slug: uniqueSlug })) {
      counter++;
      uniqueSlug = `${slug}-${counter}`;
    }
    slug = uniqueSlug;
  }

  this.slug = slug;
});

// Virtual for getting YouTube video URLs
courseSchema.virtual("youtubeVideos").get(function () {
  if (
    this.videoSource !== "youtube" ||
    !this.youtubeVideoIds ||
    this.youtubeVideoIds.length === 0
  ) {
    return [];
  }

  return this.youtubeVideoIds.map((videoId) => ({
    id: videoId,
    url: `https://www.youtube.com/embed/${videoId}`,
    thumbnail: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
  }));
});

// Virtual for getting playlist videos
courseSchema.virtual("playlistVideos").get(function () {
  if (this.videoSource !== "youtube" || !this.youtubePlaylistId) {
    return [];
  }

  return {
    playlistId: this.youtubePlaylistId,
    embedUrl: `https://www.youtube.com/embed/videoseries?list=${this.youtubePlaylistId}`,
  };
});

// Indexes
courseSchema.index({ title: "text", description: "text", tags: "text" });
courseSchema.index({ category: 1, level: 1, status: 1 });
courseSchema.index({ instructor: 1 });
courseSchema.index({ price: 1 });
courseSchema.index({ rating: -1 });
courseSchema.index({ enrolledCount: -1 });
courseSchema.index({ slug: 1 });

const Course = mongoose.model("Course", courseSchema);

export default Course;
