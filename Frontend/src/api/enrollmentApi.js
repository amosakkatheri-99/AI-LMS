import API from "./axios";

// Enroll in course
export const enrollCourse = async (courseId) => {
  try {
    const response = await API.post(`/enrollments/${courseId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Failed to enroll in course" };
  }
};

// Get user's enrollments
// Get user's enrollments
export const getMyEnrollments = async (params = {}) => {
  try {
    const response = await API.get("/enrollments/my-courses", { params });
    console.log("Raw enrollments API response:", response.data); // Add this for debugging
    return response.data;
  } catch (error) {
    console.error("Error fetching enrollments:", error);
    throw error.response?.data || { message: "Failed to fetch enrollments" };
  }
};

// Get course students (instructor only)
// Get course students (instructor only)
export const getCourseStudents = async (courseId, params = {}) => {
  try {
    console.log("Fetching students for course:", courseId);
    const response = await API.get(`/enrollments/course/${courseId}`, {
      params,
    });
    console.log("Raw API response:", response);
    console.log("Response data:", response.data);
    return response.data;
  } catch (error) {
    console.error("Error fetching course students:", error);
    throw (
      error.response?.data || { message: "Failed to fetch course students" }
    );
  }
};

// Unenroll from course
export const unenrollCourse = async (enrollmentId) => {
  try {
    const response = await API.delete(`/enrollments/${enrollmentId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Failed to unenroll from course" };
  }
};

// Get enrollment progress
export const getEnrollmentProgress = async (enrollmentId) => {
  try {
    const response = await API.get(`/enrollments/${enrollmentId}/progress`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Failed to fetch progress" };
  }
};

// Mark lesson as completed
export const completeLesson = async (enrollmentId, lessonId) => {
  try {
    const response = await API.post(
      `/enrollments/${enrollmentId}/lessons/complete`,
      { lessonId }
    );
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Failed to complete lesson" };
  }
};
