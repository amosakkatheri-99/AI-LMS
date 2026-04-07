 // frontend/src/api/courseApi.js
import api from "./axios";

// Get all courses with filters
export const getCourses = async (params = {}) => {
  try {
    const response = await api.get("/courses", { params });
    return response.data;
  } catch (error) {
    console.error("Error fetching courses:", error);
    throw error;
  }
};

// Get single course by ID
export const getCourse = async (id) => {
  try {
    const response = await api.get(`/courses/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching course ${id}:`, error);
    throw error;
  }
};

// Get course by slug (for SEO-friendly URLs)
export const getCourseBySlug = async (slug) => {
  try {
    const response = await api.get(`/courses/slug/${slug}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching course with slug ${slug}:`, error);
    throw error;
  }
};

// Create a new course
export const createCourse = async (courseData) => {
  try {
    const response = await api.post("/courses", courseData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  } catch (error) {
    // IMPROVED ERROR LOGGING
    console.error("Error creating course:");

    if (error.response) {
      // Server responded with error
      console.error("Status:", error.response.status);
      console.error("Data:", error.response.data);
      console.error("Headers:", error.response.headers);

      // Create a more informative error object
      const enhancedError = new Error(
        error.response.data?.message || "Failed to create course"
      );
      enhancedError.response = error.response;
      enhancedError.status = error.response.status;

      // Add specific error type for duplicate course
      if (error.response.status === 409) {
        enhancedError.isDuplicate = true;
        enhancedError.message =
          error.response.data?.message ||
          "A course with this title already exists";
      }

      throw enhancedError;
    } else if (error.request) {
      // Request made but no response
      console.error("No response received from server");
      throw new Error("Server did not respond. Please check your connection.");
    } else {
      // Something else
      console.error("Error:", error.message);
      throw error;
    }
  }
};

// Update a course
export const updateCourse = async (id, courseData) => {
  try {
    const response = await api.put(`/courses/${id}`, courseData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  } catch (error) {
    console.error(`Error updating course ${id}:`, error);

    if (error.response?.status === 409) {
      const enhancedError = new Error(
        error.response.data?.message ||
          "A course with this title already exists"
      );
      enhancedError.response = error.response;
      enhancedError.isDuplicate = true;
      throw enhancedError;
    }

    throw error;
  }
};

// Delete a course
export const deleteCourse = async (id) => {
  try {
    const response = await api.delete(`/courses/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error deleting course ${id}:`, error);
    throw error;
  }
};

// Get courses for the current user (based on role)
export const getUserCourses = async () => {
  try {
    // Get user from localStorage
    const userStr = localStorage.getItem("user");
    const user = userStr ? JSON.parse(userStr) : null;

    console.log("Current user role:", user?.role);

    if (user?.role === "student") {
      // Students should use the enrollments endpoint
      const response = await api.get("/enrollments/my-courses");
      console.log("Enrollments response:", response.data);

      let enrollments = [];

      // Handle different response structures
      if (response.data?.data?.enrollments) {
        enrollments = response.data.data.enrollments;
      } else if (response.data?.enrollments) {
        enrollments = response.data.enrollments;
      } else if (Array.isArray(response.data?.data)) {
        enrollments = response.data.data;
      } else if (Array.isArray(response.data)) {
        enrollments = response.data;
      }

      console.log("Extracted enrollments:", enrollments);

      // Extract courses from enrollments
      const courses = enrollments
        .map((e) => e.course || e)
        .filter((c) => c && c._id);

      console.log("Extracted courses:", courses);
      return courses;
    } else {
      // Instructors and admins can use the courses endpoint
      const response = await api.get("/courses");
      console.log("Courses response:", response.data);

      let courses = [];

      // Handle different response structures
      if (response.data?.data?.courses) {
        courses = response.data.data.courses;
      } else if (response.data?.courses) {
        courses = response.data.courses;
      } else if (Array.isArray(response.data?.data)) {
        courses = response.data.data;
      } else if (Array.isArray(response.data)) {
        courses = response.data;
      }

      // If user is instructor, filter their courses
      if (user?.role === "instructor" && courses.length > 0) {
        courses = courses.filter(
          (c) => c.instructor?._id === user._id || c.instructor === user._id
        );
      }

      console.log("Filtered courses:", courses);
      return courses;
    }
  } catch (error) {
    console.error("Error fetching user courses:", error);
    // Fallback: try to get all courses
    try {
      const response = await api.get("/courses");
      let courses = [];

      if (response.data?.data?.courses) {
        courses = response.data.data.courses;
      } else if (response.data?.courses) {
        courses = response.data.courses;
      } else if (Array.isArray(response.data?.data)) {
        courses = response.data.data;
      } else if (Array.isArray(response.data)) {
        courses = response.data;
      }

      return courses;
    } catch (fallbackError) {
      console.error("Fallback also failed:", fallbackError);
      return [];
    }
  }
};

// Get course videos (YouTube)
export const getCourseVideos = async (courseId) => {
  try {
    const response = await api.get(`/courses/${courseId}/videos`);
    return response.data;
  } catch (error) {
    console.error("Error fetching course videos:", error);
    throw error;
  }
};

// Extract YouTube IDs from URL

// backend/controllers/course.controller.js
// Extract YouTube IDs from URL
export const extractYoutubeIds = async (url) => {
  try {
    if (!url || typeof url !== "string") {
      throw new Error("YouTube URL is required");
    }

    const videoIds = [];
    let playlistId = null;

    // Extract video ID from various YouTube URL formats
    const videoPatterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&]+)/,
      /youtube\.com\/embed\/([^?]+)/,
      /youtube\.com\/v\/([^?]+)/,
    ];

    for (const pattern of videoPatterns) {
      const match = url.match(pattern);
      if (match) {
        videoIds.push(match[1]);
        break;
      }
    }

    // Extract playlist ID
    const playlistMatch = url.match(/[&?]list=([^&]+)/);
    if (playlistMatch) {
      playlistId = playlistMatch[1];
    }

    // If we have a playlist, fetch video IDs from it using YouTube API
    if (playlistId && videoIds.length === 0) {
      console.log("Found playlist ID:", playlistId);
      // You can implement playlist video fetching here if needed
    }

    return {
      data: {
        videoIds,
        playlistId,
        type: playlistId
          ? "playlist"
          : videoIds.length > 0
          ? "video"
          : "unknown",
      },
    };
  } catch (error) {
    console.error("Extract YouTube IDs error:", error);
    throw error;
  }
};
// Get courses by instructor
export const getInstructorCourses = async (instructorId) => {
  try {
    const response = await api.get(`/courses/instructor/${instructorId}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching instructor courses:", error);
    throw error;
  }
};

// Update course status (publish/unpublish)
export const updateCourseStatus = async (id, status) => {
  try {
    const response = await api.patch(`/courses/${id}/status`, { status });
    return response.data;
  } catch (error) {
    console.error(`Error updating course status ${id}:`, error);
    throw error;
  }
};