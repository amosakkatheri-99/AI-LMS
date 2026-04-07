// backend/controllers/course.controller.js
import Course from "./course.model.js";
import {
  success,
  created,
  error as apiError,
  notFound,
  badRequest,
} from "../../utils/apiResponse.js";
import { COURSE_STATUS } from "../../utils/constants.js";

// ============================================
// BASIC CRUD OPERATIONS
// ============================================

// Create a new course
export const createCourse = async (req, res, next) => {
  try {
    console.log("=== USER DEBUG ===");
    console.log("req.user:", req.user);
    console.log("req.user._id:", req.user?._id);
    console.log("req.user.id:", req.user?.id);
    console.log("==================");

    // Log received data for debugging
    console.log("Received course data:", {
      ...req.body,
      isPublished: req.body.isPublished,
      type: typeof req.body.isPublished,
    });

    const courseData = {
      ...req.body,
      instructor: req.user._id,
    };

    // Handle isPublished conversion
    if (courseData.isPublished !== undefined) {
      if (courseData.isPublished === "true" || courseData.isPublished === "1") {
        courseData.isPublished = true;
      } else if (
        courseData.isPublished === "false" ||
        courseData.isPublished === "0"
      ) {
        courseData.isPublished = false;
      }
      courseData.status = courseData.isPublished
        ? COURSE_STATUS.PUBLISHED
        : COURSE_STATUS.DRAFT;
    } else {
      courseData.status = COURSE_STATUS.DRAFT;
    }

    // Handle thumbnail upload
    if (req.file) {
      courseData.thumbnail = `/uploads/${req.file.filename}`;
    }

    // Ensure array fields are actually arrays
    const arrayFields = [
      "learningObjectives",
      "prerequisites",
      "tags",
      "youtubeVideoIds",
    ];
    arrayFields.forEach((field) => {
      if (courseData[field]) {
        // If it's a string, try to parse it
        if (typeof courseData[field] === "string") {
          try {
            courseData[field] = JSON.parse(courseData[field]);
          } catch {
            courseData[field] = courseData[field]
              .split(",")
              .map((item) => item.trim());
          }
        }
        // If it's not an array after processing, make it an array
        if (!Array.isArray(courseData[field])) {
          courseData[field] = courseData[field]
            ? [courseData[field].toString()]
            : [];
        }
      } else {
        courseData[field] = [];
      }
    });

    // Handle price conversion
    if (courseData.price && typeof courseData.price === "string") {
      const priceNum = parseFloat(courseData.price);
      courseData.price = isNaN(priceNum) ? 0 : priceNum;
    }

    // Handle YouTube data
    if (courseData.videoSource === "youtube") {
      if (courseData.youtubePlaylistId) {
        courseData.youtubePlaylistId = courseData.youtubePlaylistId;
      }
      // Ensure youtubeVideoIds is an array
      if (
        courseData.youtubeVideoIds &&
        !Array.isArray(courseData.youtubeVideoIds)
      ) {
        courseData.youtubeVideoIds = [courseData.youtubeVideoIds];
      }
    }

    console.log("Processed course data:", {
      isPublished: courseData.isPublished,
      status: courseData.status,
      learningObjectives: courseData.learningObjectives,
      prerequisites: courseData.prerequisites,
      tags: courseData.tags,
      price: courseData.price,
    });

    // The pre-save middleware in the model will generate the slug automatically
    const course = await Course.create(courseData);
    return created(res, course, "Course created successfully");
  } catch (error) {
    console.error("Create course error:", error);

    // Improved error handling for duplicate key errors
    if (error.code === 11000) {
      // Duplicate key error
      const field = Object.keys(error.keyPattern)[0];
      if (field === "slug") {
        return apiError(
          res,
          "A course with a similar title already exists. Please use a different title.",
          409
        );
      }
      return apiError(
        res,
        `Duplicate value for ${field}. Please use a different value.`,
        409
      );
    }

    next(error);
  }
};

// Get all courses
export const getCourses = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      category,
      level,
      status,
      search,
      sortBy = "createdAt",
      order = "desc",
    } = req.query;

    const query = {};

    // Filter by status (only show published courses to students)
    if (!req.user || req.user.role === "student") {
      query.status = "published";
    } else if (status) {
      query.status = status;
    }

    // Apply filters
    if (category) query.category = category;
    if (level) query.level = level;

    // Search by text
    if (search) {
      query.$text = { $search: search };
    }

    // If user is instructor, show only their courses (for dashboard)
    if (
      req.user &&
      req.user.role === "instructor" &&
      req.query.mine === "true"
    ) {
      query.instructor = req.user._id;
    }

    console.log("Course query:", JSON.stringify(query, null, 2));

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sortOrder = order === "desc" ? -1 : 1;

    const [courses, total] = await Promise.all([
      Course.find(query)
        .populate("instructor", "name email profile")
        .skip(skip)
        .limit(parseInt(limit))
        .sort({ [sortBy]: sortOrder }),
      Course.countDocuments(query),
    ]);

    console.log(`Found ${courses.length} courses out of ${total} total`);

    return success(
      res,
      {
        courses: courses,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit)),
        },
      },
      "Courses fetched successfully"
    );
  } catch (error) {
    console.error("Get courses error:", error);
    next(error);
  }
};

// Get single course by ID or slug
export const getCourse = async (req, res, next) => {
  try {
    let course;

    // Check if the parameter is an ObjectId or slug
    if (req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      // It's an ObjectId
      course = await Course.findById(req.params.id)
        .populate("instructor", "name email profile bio")
        .populate("students", "name email profile");
    } else {
      // It's a slug
      course = await Course.findOne({ slug: req.params.id })
        .populate("instructor", "name email profile bio")
        .populate("students", "name email profile");
    }

    if (!course) {
      return notFound(res, "Course not found");
    }

    // Check if course is published or user has access
    if (course.status !== COURSE_STATUS.PUBLISHED) {
      if (
        !req.user ||
        (req.user.role !== "admin" &&
          course.instructor._id.toString() !== req.user._id.toString())
      ) {
        return apiError(res, "Course not available", 403);
      }
    }

    return success(res, course, "Course fetched successfully");
  } catch (error) {
    console.error("Get course error:", error);
    next(error);
  }
};

// Update course
export const updateCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return notFound(res, "Course not found");
    }

    // Check ownership
    if (
      course.instructor.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return apiError(res, "Not authorized to update this course", 403);
    }

    const updateData = { ...req.body };

    // If title is being updated, remove slug to trigger regeneration
    if (updateData.title && updateData.title !== course.title) {
      delete updateData.slug; // Let the pre-save middleware regenerate it
    }

    // Handle thumbnail update
    if (req.file) {
      updateData.thumbnail = `/uploads/${req.file.filename}`;
    }

    // Parse JSON strings if needed
    if (typeof updateData.learningObjectives === "string") {
      try {
        updateData.learningObjectives = JSON.parse(
          updateData.learningObjectives
        );
      } catch (e) {
        updateData.learningObjectives = updateData.learningObjectives
          .split(",")
          .map((item) => item.trim());
      }
    }

    if (typeof updateData.prerequisites === "string") {
      try {
        updateData.prerequisites = JSON.parse(updateData.prerequisites);
      } catch (e) {
        updateData.prerequisites = updateData.prerequisites
          .split(",")
          .map((item) => item.trim());
      }
    }

    if (typeof updateData.tags === "string") {
      try {
        updateData.tags = JSON.parse(updateData.tags);
      } catch (e) {
        updateData.tags = updateData.tags.split(",").map((item) => item.trim());
      }
    }

    // Handle YouTube data
    if (updateData.videoSource === "youtube") {
      if (updateData.youtubePlaylistId) {
        updateData.youtubePlaylistId = updateData.youtubePlaylistId;
      } else if (updateData.youtubeVideoIds) {
        if (typeof updateData.youtubeVideoIds === "string") {
          try {
            updateData.youtubeVideoIds = JSON.parse(updateData.youtubeVideoIds);
          } catch (e) {
            updateData.youtubeVideoIds = updateData.youtubeVideoIds
              .split(",")
              .map((item) => item.trim());
          }
        }
      }
    }

    const updatedCourse = await Course.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    return success(res, updatedCourse, "Course updated successfully");
  } catch (error) {
    console.error("Update course error:", error);

    // Handle duplicate key error
    if (error.code === 11000) {
      return apiError(
        res,
        "A course with this title already exists. Please use a different title.",
        409
      );
    }

    next(error);
  }
};

// Delete course
export const deleteCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return notFound(res, "Course not found");
    }

    // Check ownership
    if (
      course.instructor.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return apiError(res, "Not authorized to delete this course", 403);
    }

    await Course.findByIdAndDelete(req.params.id);
    return success(res, null, "Course deleted successfully");
  } catch (error) {
    console.error("Delete course error:", error);
    next(error);
  }
};

// ============================================
// YOUTUBE INTEGRATION
// ============================================

// Get YouTube video details
export const getCourseVideos = async (req, res, next) => {
  try {
    const { id } = req.params;
    const course = await Course.findById(id).select(
      "title youtubeVideoIds youtubePlaylistId videoSource"
    );

    if (!course) {
      return notFound(res, "Course not found");
    }

    let videos = [];

    if (course.videoSource === "youtube") {
      if (course.youtubePlaylistId) {
        videos = {
          type: "playlist",
          playlistId: course.youtubePlaylistId,
          embedUrl: `https://www.youtube.com/embed/videoseries?list=${course.youtubePlaylistId}`,
        };
      } else if (course.youtubeVideoIds && course.youtubeVideoIds.length > 0) {
        videos = {
          type: "individual",
          videos: course.youtubeVideoIds.map((videoId) => ({
            id: videoId,
            url: `https://www.youtube.com/embed/${videoId}`,
            thumbnail: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
          })),
        };
      }
    }

    return success(
      res,
      {
        courseId: course._id,
        courseTitle: course.title,
        videoSource: course.videoSource,
        videos,
      },
      "Videos fetched successfully"
    );
  } catch (error) {
    console.error("Get course videos error:", error);
    next(error);
  }
};

// Extract YouTube video IDs from URL
export const extractYoutubeIds = async (req, res, next) => {
  try {
    const { url } = req.body;

    if (!url) {
      return badRequest(res, "YouTube URL is required");
    }

    const videoIds = [];
    let playlistId = null;

    // Extract video ID from URL
    const videoMatch = url.match(
      /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&]+)/
    );
    if (videoMatch) {
      videoIds.push(videoMatch[1]);
    }

    // Extract playlist ID from URL
    const playlistMatch = url.match(/[&?]list=([^&]+)/);
    if (playlistMatch) {
      playlistId = playlistMatch[1];
    }

    return success(
      res,
      {
        videoIds,
        playlistId,
        type: playlistId ? "playlist" : "video",
      },
      "YouTube IDs extracted successfully"
    );
  } catch (error) {
    console.error("Extract YouTube IDs error:", error);
    next(error);
  }
};

// ============================================
// ADDITIONAL UTILITY FUNCTIONS
// ============================================

// Get courses by instructor
export const getInstructorCourses = async (req, res, next) => {
  try {
    const instructorId = req.params.id || req.user._id;

    const courses = await Course.find({
      instructor: instructorId,
      ...(req.user.role === "student"
        ? { status: COURSE_STATUS.PUBLISHED }
        : {}),
    }).populate("instructor", "name email");

    return success(res, courses, "Instructor courses fetched successfully");
  } catch (error) {
    console.error("Get instructor courses error:", error);
    next(error);
  }
};

// Update course status (publish/unpublish)
export const updateCourseStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!Object.values(COURSE_STATUS).includes(status)) {
      return badRequest(res, "Invalid status");
    }

    const course = await Course.findById(req.params.id);

    if (!course) {
      return notFound(res, "Course not found");
    }

    // Check ownership
    if (
      course.instructor.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return apiError(res, "Not authorized", 403);
    }

    course.status = status;
    await course.save();

    return success(res, course, `Course ${status} successfully`);
  } catch (error) {
    console.error("Update course status error:", error);
    next(error);
  }
};

// Get course by slug (public endpoint)
export const getCourseBySlug = async (req, res, next) => {
  try {
    const { slug } = req.params;

    const course = await Course.findOne({ slug })
      .populate("instructor", "name email profile bio")
      .populate("students", "name email profile");

    if (!course) {
      return notFound(res, "Course not found");
    }

    // Check if course is published
    if (course.status !== COURSE_STATUS.PUBLISHED) {
      // If user is logged in and is the instructor or admin, allow access
      if (
        !req.user ||
        (req.user.role !== "admin" &&
          course.instructor._id.toString() !== req.user._id.toString())
      ) {
        return apiError(res, "Course not available", 403);
      }
    }

    return success(res, course, "Course fetched successfully");
  } catch (error) {
    console.error("Get course by slug error:", error);
    next(error);
  }
};