import api from "./axios";
import { getCourseStudents } from "../../src/api/enrollmentApi";
// Get all attendance records
export const getAttendance = async (params = {}) => {
  try {
    const response = await api.get("/attendance", { params });
    return response.data;
  } catch (error) {
    console.error("Error fetching attendance:", error);
    throw error;
  }
};

// Get attendance by ID
export const getAttendanceById = async (id) => {
  try {
    const response = await api.get(`/attendance/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching attendance ${id}:`, error);
    throw error;
  }
};

// Get attendance by course
export const getAttendanceByCourse = async (courseId, params = {}) => {
  try {
    const response = await api.get(`/attendance/course/${courseId}`, {
      params,
    });
    return response.data;
  } catch (error) {
    console.error(`Error fetching attendance for course ${courseId}:`, error);
    throw error;
  }
};

// Get attendance by student
export const getAttendanceByStudent = async (studentId, params = {}) => {
  try {
    const response = await api.get(`/attendance/student/${studentId}`, {
      params,
    });
    return response.data;
  } catch (error) {
    console.error(`Error fetching attendance for student ${studentId}:`, error);
    throw error;
  }
};

// ✅ FIXED: Get attendance statistics with proper error handling
export const getAttendanceStats = async (params = {}) => {
  try {
    const response = await api.get("/attendance/stats", { params });

    // Check if response has the expected structure
    if (response.data && response.data.success) {
      return response.data;
    } else {
      // Return a default structure if response is not as expected
      return {
        success: true,
        data: [],
        message: "No attendance stats available",
      };
    }
  } catch (error) {
    console.error("Error fetching attendance stats:", error);
    // Return a default object instead of throwing
    return {
      success: false,
      data: [],
      message: error.message || "Failed to fetch attendance stats",
    };
  }
};

// Create attendance record
export const createAttendance = async (attendanceData) => {
  try {
    const response = await api.post("/attendance", attendanceData);
    return response.data;
  } catch (error) {
    console.error("Error creating attendance:", error);
    throw error;
  }
};

// Update attendance
export const updateAttendance = async (id, attendanceData) => {
  try {
    const response = await api.put(`/attendance/${id}`, attendanceData);
    return response.data;
  } catch (error) {
    console.error(`Error updating attendance ${id}:`, error);
    throw error;
  }
};

// Delete attendance
export const deleteAttendance = async (id) => {
  try {
    const response = await api.delete(`/attendance/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error deleting attendance ${id}:`, error);
    throw error;
  }
};

// Mark attendance (for instructors)
export const markAttendance = async (data) => {
  try {
    const response = await api.post("/attendance/mark", data);
    return response.data;
  } catch (error) {
    console.error("Error marking attendance:", error);
    throw error;
  }
};

// Get attendance summary
export const getAttendanceSummary = async (params = {}) => {
  try {
    const response = await api.get("/attendance/summary", { params });
    return response.data;
  } catch (error) {
    console.error("Error fetching attendance summary:", error);
    throw error;
  }
};
// Add this to your attendanceApi.js if not already present
// Get students enrolled in a course
// Get course students (instructor only)
// Get course students (instructor only)
