import API from "./axios";

// Helper function to format due date
const formatDueDate = (dueDate) => {
  if (!dueDate) return null;

  console.log("📅 Formatting due date - Input:", dueDate);

  // Try to parse and format
  try {
    const dateObj = new Date(dueDate);
    if (!isNaN(dateObj.getTime())) {
      const formatted = dateObj.toISOString();
      console.log("✅ Formatted dueDate:", formatted);
      return formatted;
    }
  } catch (err) {
    console.error("❌ Error parsing date:", err);
  }

  return null;
};

// Get assignments for a course
export const getAssignments = async (courseId, params = {}) => {
  try {
    if (!courseId) {
      throw new Error("Course ID is required");
    }
    const response = await API.get(`/assignments/course/${courseId}`, {
      params,
    });
    return response.data;
  } catch (error) {
    console.error("Error in getAssignments:", error);
    throw error.response?.data || { message: "Failed to fetch assignments" };
  }
};

// Get assignment by ID
export const getAssignment = async (assignmentId) => {
  try {
    const response = await API.get(`/assignments/${assignmentId}`);
    return response.data;
  } catch (error) {
    console.error("Error in getAssignment:", error);
    throw error.response?.data || { message: "Failed to fetch assignment" };
  }
};

// Create assignment (instructor only)
export const createAssignment = async (assignmentData) => {
  try {
    console.log("📥 Received assignment data:", assignmentData);

    // Create a clean copy of the data
    const cleanData = {
      title: assignmentData.title?.trim(),
      description: assignmentData.description?.trim() || "",
      type: assignmentData.type,
      points: parseInt(assignmentData.points) || 100,
    };

    // Handle course field correctly
    if (assignmentData.course) {
      cleanData.course = assignmentData.course;
    } else if (assignmentData.courseId) {
      cleanData.course = assignmentData.courseId;
    }

    // Format due date correctly
    if (assignmentData.dueDate) {
      const formattedDueDate = formatDueDate(assignmentData.dueDate);
      if (formattedDueDate) {
        cleanData.dueDate = formattedDueDate;
      } else {
        cleanData.dueDate = assignmentData.dueDate;
      }
    }

    // Handle questions for quizzes
    if (assignmentData.type === "quiz" && assignmentData.questions) {
      cleanData.questions = assignmentData.questions.map((q) => ({
        text: q.text,
        type: q.type,
        points: q.points || 1,
        correctAnswer: q.correctAnswer,
        options: q.type === "multiple-choice" ? q.options : undefined,
      }));
      console.log(`📝 Added ${cleanData.questions.length} questions`);
    } else if (assignmentData.type === "quiz") {
      cleanData.questions = [];
    }

    console.log("📤 Final API Payload:", JSON.stringify(cleanData, null, 2));
    console.log("📤 course field:", cleanData.course);
    console.log("📤 dueDate field:", cleanData.dueDate);

    const response = await API.post("assignments", cleanData);
    console.log("✅ Assignment created successfully:", response.data);
    return response.data;
  } catch (error) {
    console.error("❌ Error in createAssignment:", error);
    throw error.response?.data || { message: "Failed to create assignment" };
  }
};

// Update assignment (instructor only)
export const updateAssignment = async (assignmentId, assignmentData) => {
  try {
    const response = await API.put(
      `/assignments/${assignmentId}`,
      assignmentData
    );
    return response.data;
  } catch (error) {
    console.error("Error in updateAssignment:", error);
    throw error.response?.data || { message: "Failed to update assignment" };
  }
};

// Delete assignment (instructor only)
export const deleteAssignment = async (assignmentId) => {
  try {
    const response = await API.delete(`/assignments/${assignmentId}`);
    return response.data;
  } catch (error) {
    console.error("Error in deleteAssignment:", error);
    throw error.response?.data || { message: "Failed to delete assignment" };
  }
};

// Submit assignment (student only)
export const submitAssignment = async (assignmentId, submissionData) => {
  try {
    const token = localStorage.getItem("token");
    const isFormData = submissionData instanceof FormData;

    let requestData;
    let headers = {
      Authorization: `Bearer ${token}`,
    };

    if (isFormData) {
      // For file uploads - ensure assignmentId is included
      if (!submissionData.has("assignmentId")) {
        submissionData.append("assignmentId", assignmentId);
      }
      if (!submissionData.has("content")) {
        submissionData.append("content", "File submission");
      }
      requestData = submissionData;
      // Don't set Content-Type - let browser set it with boundary
    } else {
      // For quiz submissions
      requestData = {
        assignmentId: assignmentId,
        content: JSON.stringify(submissionData),
        attachments: [],
      };
      headers["Content-Type"] = "application/json";
    }

    console.log("📤 Submitting assignment to:", "/api/v1/submissions");
    console.log("📝 Assignment ID:", assignmentId);
    console.log("📦 Is FormData:", isFormData);

    const response = await API.post("/submissions", requestData, { headers });
    console.log("✅ Submission response:", response.data);
    return response.data;
  } catch (error) {
    console.error("Error in submitAssignment:", error);
    console.error("Error response:", error.response?.data);
    throw error.response?.data || { message: "Failed to submit assignment" };
  }
};

// Get submissions for an assignment (instructor only)
export const getSubmissions = async (assignmentId, params = {}) => {
  try {
    const response = await API.get(`/submissions/assignment/${assignmentId}`, {
      params,
    });
    return response.data;
  } catch (error) {
    console.error("Error in getSubmissions:", error);
    throw error.response?.data || { message: "Failed to fetch submissions" };
  }
};

// Get student's own submissions
export const getMySubmissions = async (params = {}) => {
  try {
    const response = await API.get("/submissions/my-submissions", {
      params,
    });
    return response.data;
  } catch (error) {
    console.error("Error in getMySubmissions:", error);
    throw (
      error.response?.data || { message: "Failed to fetch your submissions" }
    );
  }
};

// Get submission by ID
export const getSubmissionById = async (submissionId) => {
  try {
    const response = await API.get(`/submissions/${submissionId}`);
    return response.data;
  } catch (error) {
    console.error("Error in getSubmissionById:", error);
    throw error.response?.data || { message: "Failed to fetch submission" };
  }
};

// Grade submission (instructor only)
export const gradeSubmission = async (submissionId, gradeData) => {
  try {
    console.log("📝 Grading submission:", submissionId, gradeData);
    const response = await API.post(`/submissions/${submissionId}/grade`, {
      grade: gradeData.score,
      feedback: gradeData.feedback,
    });
    console.log("✅ Grade submission response:", response.data);
    return response.data;
  } catch (error) {
    console.error("Error in gradeSubmission:", error);
    throw error.response?.data || { message: "Failed to grade submission" };
  }
};

// Resubmit assignment (student only)
export const resubmitAssignment = async (
  submissionId,
  content,
  attachments = []
) => {
  try {
    const response = await API.put(`/submissions/${submissionId}/resubmit`, {
      content,
      attachments,
    });
    return response.data;
  } catch (error) {
    console.error("Error in resubmitAssignment:", error);
    throw error.response?.data || { message: "Failed to resubmit assignment" };
  }
};

// Get assignment analytics
export const getAssignmentAnalytics = async (assignmentId) => {
  try {
    const assignment = await getAssignment(assignmentId);
    const submissionsData = await getSubmissions(assignmentId);

    const submissions = Array.isArray(submissionsData?.submissions)
      ? submissionsData.submissions
      : Array.isArray(submissionsData)
      ? submissionsData
      : [];

    const analytics = calculateAnalytics(assignment, submissions);
    return analytics;
  } catch (error) {
    console.error("Error in getAssignmentAnalytics:", error);
    throw error.response?.data || { message: "Failed to fetch analytics" };
  }
};

// Helper function to calculate analytics from submissions
const calculateAnalytics = (assignment, submissions) => {
  const totalStudents = submissions.length;
  const gradedSubmissions = submissions.filter(
    (s) => s.grade !== null && s.grade !== undefined
  );

  const scores = gradedSubmissions.map((s) => s.grade || 0);
  const totalPoints = assignment?.points || 100;

  const averageScore =
    scores.length > 0
      ? (scores.reduce((a, b) => a + b, 0) / scores.length / totalPoints) * 100
      : 0;

  const highestScore =
    scores.length > 0 ? (Math.max(...scores) / totalPoints) * 100 : 0;
  const lowestScore =
    scores.length > 0 ? (Math.min(...scores) / totalPoints) * 100 : 0;

  const distribution = {
    "0-25%": 0,
    "26-50%": 0,
    "51-75%": 0,
    "76-100%": 0,
  };

  gradedSubmissions.forEach((sub) => {
    const percentage = (sub.grade / totalPoints) * 100;
    if (percentage <= 25) distribution["0-25%"]++;
    else if (percentage <= 50) distribution["26-50%"]++;
    else if (percentage <= 75) distribution["51-75%"]++;
    else distribution["76-100%"]++;
  });

  const weakStudents = gradedSubmissions
    .filter((sub) => {
      const percentage = (sub.grade / totalPoints) * 100;
      return percentage < 60;
    })
    .map((sub) => ({
      id: sub.student?._id || sub.student,
      name: sub.student?.name || sub.studentName || "Unknown",
      email: sub.student?.email,
      score: sub.grade,
      totalPoints,
      percentage: (sub.grade / totalPoints) * 100,
      submissionId: sub._id,
    }));

  const recommendations = [];

  if (weakStudents.length > 0) {
    recommendations.push(
      `Schedule a review session for ${weakStudents.length} students scoring below 60%`
    );
  }

  if (submissions.length < totalStudents) {
    const pendingCount = totalStudents - submissions.length;
    recommendations.push(`${pendingCount} students haven't submitted yet`);
  }

  return {
    assignmentId: assignment?._id,
    title: assignment?.title,
    totalStudents,
    submittedCount: submissions.length,
    gradedCount: gradedSubmissions.length,
    averageScore: Math.round(averageScore * 10) / 10,
    highestScore: Math.round(highestScore * 10) / 10,
    lowestScore: Math.round(lowestScore * 10) / 10,
    distribution,
    weakStudents,
    recommendations,
    pendingSubmissions: submissions.filter((s) => !s.grade).length,
  };
};

// Get student's assignments
export const getStudentAssignments = async (studentId, courseId = null) => {
  try {
    const params = {};
    if (courseId) params.courseId = courseId;

    const response = await API.get(`/assignments/student/${studentId}`, {
      params,
    });
    return response.data;
  } catch (error) {
    console.error("Error in getStudentAssignments:", error);
    throw (
      error.response?.data || { message: "Failed to fetch student assignments" }
    );
  }
};
