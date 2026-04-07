import { useEffect, useState, useCallback, useMemo } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  getAssignments,
  submitAssignment,
  getAssignmentAnalytics,
  deleteAssignment,
  createAssignment,
  gradeSubmission,
  updateAssignment,
} from "../../api/assignmentApi";
import { getUserCourses } from "../../api/courseApi";
import { useAuth } from "../../hooks/useAuth";
import {
  FileText,
  Clock,
  Calendar,
  CheckCircle,
  AlertCircle,
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  ChevronRight,
  Award,
  Users,
  Upload,
  FileUp,
  HelpCircle,
  BarChart3,
  AlertTriangle,
  BookOpen,
  XCircle,
  Check,
  Download,
  Eye,
  TrendingUp,
  UserX,
  Zap,
  GraduationCap,
  Brain,
  Lightbulb,
  Target,
  ThumbsUp,
} from "lucide-react";
import { formatDate, getRelativeTime } from "../../utils/helper";
import { showToast } from "../../utils/toast";

// ✅ FIX: Use Vite's import.meta.env instead of process.env
// Vite requires environment variables to be prefixed with VITE_
const AI_SERVICE_URL =
  import.meta.env.VITE_AI_SERVICE_URL || "http://localhost:5001";
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Debug log to verify environment variables
if (import.meta.env.DEV) {
  console.log("🔧 Environment Configuration:", {
    AI_SERVICE_URL,
    API_BASE_URL,
    MODE: import.meta.env.MODE,
    DEV: import.meta.env.DEV,
    PROD: import.meta.env.PROD,
    BASE_URL: import.meta.env.BASE_URL,
  });
}

const AssignmentsPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const rawCourseId = searchParams.get("courseId");
  const courseId = useMemo(() => {
    if (!rawCourseId || !/^[0-9a-fA-F]{24}$/i.test(rawCourseId)) {
      return null;
    }
    return rawCourseId;
  }, [rawCourseId]);

  useEffect(() => {
    if (rawCourseId && !courseId) {
      showToast.error("Invalid course selected");
      navigate("/assignments");
    }
  }, [courseId, rawCourseId, navigate]);

  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [sortBy, setSortBy] = useState("dueDate");
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [showSubmissionModal, setShowSubmissionModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [showGradingModal, setShowGradingModal] = useState(false);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [submissionData, setSubmissionData] = useState({
    file: null,
    answers: {},
  });
  const [weakStudents, setWeakStudents] = useState([]);
  const [userCourses, setUserCourses] = useState([]);
  const [newAssignment, setNewAssignment] = useState({
    title: "",
    description: "",
    type: "file",
    dueDate: "",
    points: 100,
    courseId: "",
    questions: [],
  });
  const [currentQuestion, setCurrentQuestion] = useState({
    text: "",
    type: "multiple-choice",
    options: ["", ""],
    points: 1,
    correctAnswer: "",
  });
  const [submissions, setSubmissions] = useState([]);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [gradeData, setGradeData] = useState({
    score: 0,
    feedback: "",
  });

  // AI Analysis States
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [showAiFeedback, setShowAiFeedback] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);

  // Debug: Log user role on mount
  useEffect(() => {
    console.log("🔐 User Authentication Status:", {
      isLoggedIn: !!user,
      userRole: user?.role,
      userId: user?._id,
      userName: user?.name,
    });
  }, [user]);

  // Debug: Log assignments data
  useEffect(() => {
    console.log("👤 User Debug Info:", {
      role: user?.role,
      isStudent: user?.role === "student",
      isTeacher: user?.role !== "student",
      userId: user?._id,
    });
    console.log("📚 Assignments Debug:", {
      total: assignments.length,
      assignments: assignments.map((a) => ({
        id: a._id,
        title: a.title,
        type: a.type,
        hasSubmission: !!a.userSubmission,
        submission: a.userSubmission,
        dueDate: a.dueDate,
      })),
    });
  }, [user, assignments]);

  const fetchUserCourses = useCallback(async () => {
    try {
      const data = await getUserCourses();
      const coursesArray = Array.isArray(data) ? data : data?.courses || [];
      setUserCourses(coursesArray);
    } catch (error) {
      console.error("Error fetching courses:", error);
      setUserCourses([]);
    }
  }, []);

  useEffect(() => {
    fetchUserCourses();
  }, [fetchUserCourses]);

  const fetchAssignments = useCallback(async () => {
    if (!courseId) {
      console.log("❌ No valid courseId, skipping fetch");
      setAssignments([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      console.log("📡 Fetching assignments for course:", courseId);
      console.log("🔑 Auth token exists?", !!localStorage.getItem("token"));

      const data = await getAssignments(courseId);

      let assignmentsData = [];

      if (Array.isArray(data)) {
        assignmentsData = data;
      } else if (data && data.assignments && Array.isArray(data.assignments)) {
        assignmentsData = data.assignments;
      } else if (data && data.data && Array.isArray(data.data)) {
        assignmentsData = data.data;
      } else if (data && typeof data === "object") {
        if (data._id && data.title) {
          assignmentsData = [data];
        } else {
          for (let key in data) {
            if (Array.isArray(data[key]) && data[key].length > 0) {
              assignmentsData = data[key];
              break;
            }
          }
        }
      }

      console.log("📊 Final assignmentsData count:", assignmentsData.length);
      setAssignments(assignmentsData);
      setLoading(false);
    } catch (error) {
      console.error("❌ Error fetching assignments:", error);
      showToast.error("Failed to load assignments");
      setAssignments([]);
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    if (courseId) {
      fetchAssignments();
    } else {
      setLoading(false);
    }
  }, [courseId, fetchAssignments]);

  useEffect(() => {
    console.log("📊 Current assignments in state:", {
      count: assignments.length,
      assignments: assignments.map((a) => ({
        id: a._id,
        title: a.title,
        type: a.type,
        dueDate: a.dueDate,
      })),
    });
  }, [assignments]);

  const analyzeWeakStudents = useCallback((allSubmissions) => {
    const studentPerformance = {};

    allSubmissions.forEach((submission) => {
      const studentId =
        submission.studentId || submission.student?._id || submission.student;
      if (!studentPerformance[studentId]) {
        studentPerformance[studentId] = {
          name:
            submission.studentName ||
            submission.student?.name ||
            `Student ${studentId}`,
          submissions: 0,
          totalScore: 0,
          totalPoints: 0,
          id: studentId,
        };
      }

      studentPerformance[studentId].submissions += 1;
      if (submission.grade) {
        studentPerformance[studentId].totalScore += submission.grade.score;
        studentPerformance[studentId].totalPoints +=
          submission.grade.maxScore || 100;
      }
    });

    const weak = Object.values(studentPerformance)
      .filter((student) => {
        const avgPercentage =
          student.totalPoints > 0
            ? (student.totalScore / student.totalPoints) * 100
            : 0;
        return avgPercentage < 60 && student.submissions > 0;
      })
      .sort(
        (a, b) => b.totalScore / b.totalPoints - a.totalScore / a.totalPoints
      );

    setWeakStudents(weak);
    return weak;
  }, []);

  const validateAndFormatDueDate = (dueDateValue) => {
    if (!dueDateValue) {
      return { error: "Due date is required" };
    }

    const date = new Date(dueDateValue);
    if (isNaN(date.getTime())) {
      return { error: "Invalid date format" };
    }

    const now = new Date();
    now.setSeconds(0, 0);
    date.setSeconds(0, 0);

    if (date <= now) {
      return { error: "Due date must be in the future" };
    }

    return { formattedDate: date.toISOString() };
  };

  // ✅ FIXED: AI Analysis Function with proper URL
  const analyzeAssignmentWithAI = async (
    assignmentId,
    file,
    assignmentTitle,
    courseId,
    retryCount = 0
  ) => {
    try {
      setAnalyzing(true);
      showToast.info("🤖 AI is analyzing your assignment...");

      // Add delay to ensure submission is saved in database
      if (retryCount === 0) {
        await new Promise((resolve) => setTimeout(resolve, 3000));
      }

      const formData = new FormData();
      formData.append("file", file);
      formData.append("assignmentId", assignmentId);
      formData.append("title", assignmentTitle);
      formData.append("courseId", courseId);

      const token = localStorage.getItem("token");

      // ✅ FIX: Use the correct URL for AI service
      const response = await fetch(
        `${AI_SERVICE_URL}/api/ai/analyze-assignment`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        console.error("AI API Error:", errorData);

        if (
          errorData.message?.includes("submission not found") &&
          retryCount < 3
        ) {
          console.log(`Retrying AI analysis (attempt ${retryCount + 1}/3)...`);
          await new Promise((resolve) => setTimeout(resolve, 2000));
          return analyzeAssignmentWithAI(
            assignmentId,
            file,
            assignmentTitle,
            courseId,
            retryCount + 1
          );
        }

        throw new Error(errorData.message || "AI analysis failed");
      }

      const analysis = await response.json();
      console.log("🤖 AI Analysis Result:", analysis);

      const performanceLevel = analysis.score >= 70 ? "Good" : "Weak";
      analysis.performanceSummary = {
        level: performanceLevel,
        message:
          performanceLevel === "Good"
            ? "✅ Excellent work! Your assignment shows strong understanding of the concepts."
            : "⚠️ Your assignment needs improvement. Review the feedback below to strengthen your understanding.",
        color: performanceLevel === "Good" ? "green" : "orange",
      };

      setAiAnalysis(analysis);
      setShowAiFeedback(true);
      showToast.success(
        `✅ AI analysis complete! Performance: ${performanceLevel} (${analysis.score}%)`
      );

      return analysis;
    } catch (error) {
      console.error("AI Analysis Error:", error);
      showToast.error(
        "⚠️ AI analysis failed. Your assignment was submitted but AI feedback will be available later."
      );
      return null;
    } finally {
      setAnalyzing(false);
    }
  };

  // Quiz Analysis Function
  const analyzeQuizWithAI = async (quizData, answers) => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(`${AI_SERVICE_URL}/api/ai/analyze-quiz`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ quizData, answers }),
      });

      if (!response.ok) {
        throw new Error("Quiz analysis failed");
      }

      const analysis = await response.json();
      console.log("📊 Quiz Analysis Result:", analysis);

      return analysis;
    } catch (error) {
      console.error("Quiz Analysis Error:", error);
      return null;
    }
  };
  const handleCreateAssignment = async () => {
    try {
      if (!newAssignment.title) {
        showToast.error("Please enter assignment title");
        return;
      }

      if (!newAssignment.dueDate) {
        showToast.error("Please select due date");
        return;
      }

      const dueDateValidation = validateAndFormatDueDate(newAssignment.dueDate);
      if (dueDateValidation.error) {
        showToast.error(dueDateValidation.error);
        return;
      }

      const payload = {
        title: newAssignment.title,
        description: newAssignment.description,
        type: newAssignment.type,
        course: courseId || newAssignment.courseId,
        dueDate: dueDateValidation.formattedDate,
        points: Number(newAssignment.points),
      };

      if (newAssignment.type === "quiz") {
        if (newAssignment.questions.length === 0) {
          showToast.error("Please add at least one question for the quiz");
          return;
        }
        payload.questions = newAssignment.questions;
      }

      await createAssignment(payload);
      showToast.success("Assignment created successfully!");
      setShowCreateModal(false);
      resetNewAssignment();
      fetchAssignments();
    } catch (error) {
      console.error("Error creating assignment:", error);
      showToast.error(error.message || "Failed to create assignment");
    }
  };

  const handleUpdateAssignment = async () => {
    try {
      await updateAssignment(selectedAssignment._id, newAssignment);
      showToast.success("Assignment updated successfully");
      setShowEditModal(false);
      resetNewAssignment();
      fetchAssignments();
    } catch (error) {
      console.error("Error updating assignment:", error);
      showToast.error(error.message || "Failed to update assignment");
    }
  };

  const resetNewAssignment = () => {
    setNewAssignment({
      title: "",
      description: "",
      type: "file",
      dueDate: "",
      points: 100,
      courseId: "",
      questions: [],
    });
    setCurrentQuestion({
      text: "",
      type: "multiple-choice",
      options: ["", ""],
      points: 1,
      correctAnswer: "",
    });
  };

  const loadAssignmentForEdit = (assignment) => {
    setNewAssignment({
      ...assignment,
      courseId: courseId || assignment.courseId,
    });
    setSelectedAssignment(assignment);
    setShowEditModal(true);
    setShowCreateModal(false);
  };

  const addQuestion = () => {
    if (!currentQuestion.text) {
      showToast.error("Please enter question text");
      return;
    }

    if (currentQuestion.type === "multiple-choice") {
      const validOptions = currentQuestion.options.filter((opt) => opt.trim());
      if (validOptions.length < 2) {
        showToast.error("Please add at least 2 options");
        return;
      }
      if (!currentQuestion.correctAnswer) {
        showToast.error("Please select a correct answer");
        return;
      }
    }

    setNewAssignment({
      ...newAssignment,
      questions: [...newAssignment.questions, { ...currentQuestion }],
    });

    setCurrentQuestion({
      text: "",
      type: "multiple-choice",
      options: ["", ""],
      points: 1,
      correctAnswer: "",
    });
  };

  const removeQuestion = (index) => {
    const updatedQuestions = newAssignment.questions.filter(
      (_, i) => i !== index
    );
    setNewAssignment({ ...newAssignment, questions: updatedQuestions });
  };

  const handleOptionChange = (index, value) => {
    const updatedOptions = [...currentQuestion.options];
    updatedOptions[index] = value;
    setCurrentQuestion({ ...currentQuestion, options: updatedOptions });
  };

  const addOption = () => {
    setCurrentQuestion({
      ...currentQuestion,
      options: [...currentQuestion.options, ""],
    });
  };

  const removeOption = (index) => {
    if (currentQuestion.options.length <= 2) {
      showToast.error("Minimum 2 options required");
      return;
    }
    const updatedOptions = currentQuestion.options.filter(
      (_, i) => i !== index
    );
    setCurrentQuestion({ ...currentQuestion, options: updatedOptions });
  };

  const handleViewAnalytics = async (assignment) => {
    try {
      showToast.info("Loading analytics...");
      const analytics = await getAssignmentAnalytics(assignment._id);
      analyzeWeakStudents(assignment.allSubmissions || []);
      setAnalyticsData({
        ...analytics,
        weakStudentsCount: weakStudents.length,
        submissions: assignment.allSubmissions || [],
      });
      setSubmissions(assignment.allSubmissions || []);
      setShowAnalytics(true);
    } catch (error) {
      console.error("Analytics error:", error);
      showToast.error(error.message || "Failed to load analytics");
    }
  };

  const handleViewSubmissions = (assignment) => {
    setSelectedAssignment(assignment);
    setSubmissions(assignment.allSubmissions || []);
    setShowGradingModal(true);
  };

  const handleGradeSubmission = async () => {
    try {
      if (!gradeData.score) {
        showToast.error("Please enter a score");
        return;
      }

      await gradeSubmission(selectedSubmission._id, {
        score: gradeData.score,
        feedback: gradeData.feedback,
        maxScore: selectedAssignment.points || 100,
      });

      showToast.success("Grade submitted successfully");
      setSelectedSubmission(null);
      setGradeData({ score: 0, feedback: "" });
      fetchAssignments();
    } catch (error) {
      console.error("Error grading submission:", error);
      showToast.error(error.message || "Failed to submit grade");
    }
  };

  const handleDeleteAssignment = async (assignmentId) => {
    if (window.confirm("Are you sure you want to delete this assignment?")) {
      try {
        await deleteAssignment(assignmentId);
        showToast.success("Assignment deleted successfully");
        fetchAssignments();
      } catch (error) {
        showToast.error(error.message || "Failed to delete assignment");
      }
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        showToast.error("File size must be less than 10MB");
        return;
      }
      setSubmissionData({ ...submissionData, file });
    }
  };

  const handleQuizAnswer = (questionId, answer) => {
    setSubmissionData({
      ...submissionData,
      answers: { ...submissionData.answers, [questionId]: answer },
    });
  };

  // Fixed handleSubmitAssignment function
  const handleSubmitAssignment = async () => {
    try {
      if (!selectedAssignment) {
        showToast.error("No assignment selected");
        return;
      }

      // Check if assignment is overdue
      const dueDate = new Date(selectedAssignment.dueDate);
      const now = new Date();
      if (dueDate < now) {
        showToast.error("This assignment is overdue and cannot be submitted");
        return;
      }

      if (selectedAssignment.type === "file") {
        if (!submissionData.file) {
          showToast.error("Please select a file to upload");
          return;
        }

        const formData = new FormData();
        formData.append("file", submissionData.file);
        formData.append("assignmentId", selectedAssignment._id);
        formData.append("type", "file");

        // Submit the assignment
        showToast.info("Submitting assignment...");
        const submissionResponse = await submitAssignment(
          selectedAssignment._id,
          formData
        );

        // Wait a moment for backend to process the submission
        showToast.info("Processing submission...");
        await new Promise((resolve) => setTimeout(resolve, 2000));

        // Verify submission was successful before triggering AI
        if (submissionResponse && submissionResponse._id) {
          // Trigger AI analysis with Python backend
          await analyzeAssignmentWithAI(
            selectedAssignment._id,
            submissionData.file,
            selectedAssignment.title,
            courseId
          );
        } else {
          console.error("Submission response missing ID:", submissionResponse);
          showToast.warning(
            "Assignment submitted but AI feedback will be available later"
          );
        }

        showToast.success("Assignment submitted successfully!");
        setShowSubmissionModal(false);
        setSubmissionData({ file: null, answers: {} });
        fetchAssignments();
        return;
      } else if (selectedAssignment.type === "quiz") {
        // Quiz submission logic
        if (
          !selectedAssignment.questions ||
          selectedAssignment.questions.length === 0
        ) {
          showToast.error("This quiz has no questions yet");
          return;
        }

        const totalQuestions = selectedAssignment.questions.length;
        const answeredQuestions = Object.keys(submissionData.answers).length;

        if (answeredQuestions < totalQuestions) {
          showToast.error(
            `Please answer all ${totalQuestions} questions (${answeredQuestions}/${totalQuestions} answered)`
          );
          return;
        }

        let score = 0;
        let totalPoints = 0;

        selectedAssignment.questions.forEach((question, index) => {
          const userAnswer = submissionData.answers[question._id || index];
          const points = question.points || 1;
          totalPoints += points;

          if (userAnswer === question.correctAnswer) {
            score += points;
          }
        });

        const percentageScore = (score / totalPoints) * 100;
        const maxScore = selectedAssignment.points || 100;
        const finalScore = (percentageScore / 100) * maxScore;

        const submissionPayload = {
          type: "quiz",
          answers: submissionData.answers,
          submittedAt: new Date().toISOString(),
          grade: {
            score: Math.round(finalScore),
            maxScore: maxScore,
            autoGraded: true,
            feedback: `Auto-graded: ${Math.round(
              percentageScore
            )}% (${score}/${totalPoints} points)`,
          },
        };

        await submitAssignment(selectedAssignment._id, submissionPayload);

        // Analyze quiz with AI
        const quizAnalysis = await analyzeQuizWithAI(
          { questions: selectedAssignment.questions },
          submissionData.answers
        );

        // Determine performance level
        const performanceLevel = percentageScore >= 70 ? "Good" : "Weak";

        if (quizAnalysis) {
          showToast.info(
            `📊 Quiz Analysis: ${performanceLevel} Student (${Math.round(
              percentageScore
            )}%)`
          );
          showToast.success(
            "Quiz submitted successfully! Check your detailed feedback."
          );
        } else {
          showToast.success(
            `Quiz submitted successfully! Performance: ${performanceLevel} (${Math.round(
              percentageScore
            )}%)`
          );
        }

        setShowSubmissionModal(false);
        setSubmissionData({ file: null, answers: {} });
        fetchAssignments();
        return;
      } else {
        showToast.error("Unknown assignment type");
        return;
      }
    } catch (error) {
      console.error("Submission error:", error);
      showToast.error(error.message || "Failed to submit assignment");
    }
  };

  const getStatusInfo = (assignment) => {
    const now = new Date();
    const dueDate = new Date(assignment.dueDate);
    const submission = assignment.userSubmission;

    if (submission) {
      if (submission.grade) {
        const percentage =
          (submission.grade.score / (assignment.points || 100)) * 100;
        return {
          label: `Graded: ${submission.grade.score}/${
            assignment.points || 100
          }`,
          color:
            percentage >= 70 ? "green" : percentage >= 50 ? "yellow" : "red",
          icon: Award,
          bgClass:
            percentage >= 70
              ? "bg-green-100 dark:bg-green-900/30"
              : percentage >= 50
              ? "bg-yellow-100 dark:bg-yellow-900/30"
              : "bg-red-100 dark:bg-red-900/30",
          textClass:
            percentage >= 70
              ? "text-green-700 dark:text-green-300"
              : percentage >= 50
              ? "text-yellow-700 dark:text-yellow-300"
              : "text-red-700 dark:text-red-300",
        };
      }
      return {
        label: "Submitted",
        color: "blue",
        icon: CheckCircle,
        bgClass: "bg-blue-100 dark:bg-blue-900/30",
        textClass: "text-blue-700 dark:text-blue-300",
      };
    } else if (dueDate < now) {
      return {
        label: "Overdue",
        color: "red",
        icon: AlertCircle,
        bgClass: "bg-red-100 dark:bg-red-900/30",
        textClass: "text-red-700 dark:text-red-300",
      };
    } else {
      const daysLeft = Math.ceil((dueDate - now) / (1000 * 60 * 60 * 24));
      return {
        label: daysLeft <= 2 ? "Due Soon" : "Pending",
        color: daysLeft <= 2 ? "orange" : "blue",
        icon: daysLeft <= 2 ? AlertTriangle : Clock,
        bgClass:
          daysLeft <= 2
            ? "bg-orange-100 dark:bg-orange-900/30"
            : "bg-blue-100 dark:bg-blue-900/30",
        textClass:
          daysLeft <= 2
            ? "text-orange-700 dark:text-orange-300"
            : "text-blue-700 dark:text-blue-300",
      };
    }
  };

  const getAssignmentIcon = (type) => {
    switch (type) {
      case "quiz":
        return <HelpCircle className="w-5 h-5" />;
      case "file":
        return <FileUp className="w-5 h-5" />;
      default:
        return <FileText className="w-5 h-5" />;
    }
  };

  const filteredAssignments = useMemo(() => {
    const getStatusPriority = (assignment) => {
      const submission = assignment.userSubmission;
      if (submission?.grade) return 3;
      if (submission) return 2;
      if (new Date(assignment.dueDate) > new Date()) return 1;
      return 0;
    };

    return assignments
      .filter((a) => {
        const matchesSearch =
          !searchTerm ||
          a.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          a.description?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesType = typeFilter === "all" || a.type === typeFilter;

        let matchesStatus = statusFilter === "all";

        if (!matchesStatus) {
          const now = new Date();
          const dueDate = new Date(a.dueDate);
          const submission = a.userSubmission;

          switch (statusFilter) {
            case "submitted":
              matchesStatus = !!submission && !submission.grade;
              break;
            case "graded":
              matchesStatus = !!submission?.grade;
              break;
            case "pending":
              matchesStatus = !submission && dueDate > now;
              break;
            case "overdue":
              matchesStatus = !submission && dueDate < now;
              break;
            default:
              matchesStatus = false;
          }
        }

        return matchesSearch && matchesType && matchesStatus;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case "dueDate":
            return new Date(a.dueDate) - new Date(b.dueDate);
          case "title":
            return a.title?.localeCompare(b.title || "");
          case "status":
            return getStatusPriority(b) - getStatusPriority(a);
          default:
            return 0;
        }
      });
  }, [assignments, searchTerm, statusFilter, typeFilter, sortBy]);

  // Enhanced AI Feedback Modal Component
  const renderAIFeedbackModal = () => {
    if (!aiAnalysis) return null;

    const performanceLevel =
      aiAnalysis.performanceSummary?.level ||
      (aiAnalysis.score >= 70 ? "Good" : "Weak");
    const performanceColor = performanceLevel === "Good" ? "green" : "orange";
    const performanceIcon = performanceLevel === "Good" ? "🎉" : "⚠️";

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto bg-black bg-opacity-50">
        <div className="w-full max-w-3xl bg-white shadow-2xl dark:bg-gray-800 rounded-2xl">
          <div
            className={`sticky top-0 p-6 bg-gradient-to-r ${
              performanceLevel === "Good"
                ? "from-green-600 to-emerald-600"
                : "from-orange-600 to-red-600"
            } rounded-t-2xl`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Brain className="w-8 h-8 text-white" />
                <div>
                  <h2 className="text-2xl font-bold text-white">
                    AI Assignment Analysis
                  </h2>
                  <div className="flex items-center mt-1 space-x-2">
                    <span className="text-white/90">
                      {performanceIcon} Performance: {performanceLevel}
                    </span>
                    <span className="text-white/70">•</span>
                    <span className="text-white/90">
                      Score: {aiAnalysis.score}/100
                    </span>
                    {aiAnalysis.grade && (
                      <>
                        <span className="text-white/70">•</span>
                        <span className="text-white/90">
                          Grade: {aiAnalysis.grade}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setShowAiFeedback(false)}
                className="p-2 text-white transition-colors hover:bg-white/20 rounded-xl"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>
          </div>

          <div className="p-6 max-h-[70vh] overflow-y-auto">
            {/* Performance Summary */}
            {aiAnalysis.performanceSummary && (
              <div
                className={`p-6 mb-6 rounded-xl ${
                  performanceLevel === "Good"
                    ? "bg-green-50 dark:bg-green-900/20 border-2 border-green-200"
                    : "bg-orange-50 dark:bg-orange-900/20 border-2 border-orange-200"
                }`}
              >
                <div className="flex items-start space-x-3">
                  <span className="text-2xl">{performanceIcon}</span>
                  <div>
                    <h4
                      className={`text-lg font-semibold ${
                        performanceLevel === "Good"
                          ? "text-green-800 dark:text-green-200"
                          : "text-orange-800 dark:text-orange-200"
                      }`}
                    >
                      {performanceLevel === "Good"
                        ? "Excellent Work!"
                        : "Needs Improvement"}
                    </h4>
                    <p className="mt-2 text-gray-700 dark:text-gray-300">
                      {aiAnalysis.performanceSummary.message}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Score Section */}
            <div className="mb-8 text-center">
              <div
                className={`inline-flex items-center justify-center w-32 h-32 mb-4 rounded-full ${
                  performanceLevel === "Good"
                    ? "bg-gradient-to-br from-green-500 to-emerald-600"
                    : "bg-gradient-to-br from-orange-500 to-red-600"
                }`}
              >
                <span className="text-4xl font-bold text-white">
                  {Math.round(aiAnalysis.score)}%
                </span>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 dark:text-white">
                Overall Score: {Math.round(aiAnalysis.score)}/100
              </h3>
            </div>

            {/* Detected Programming Language */}
            {aiAnalysis.detected_language && (
              <div className="p-4 mb-6 bg-purple-50 dark:bg-purple-900/20 rounded-xl">
                <div className="flex items-center space-x-2">
                  <GraduationCap className="w-5 h-5 text-purple-600" />
                  <span className="font-semibold text-purple-800 dark:text-purple-200">
                    Detected Language: {aiAnalysis.detected_language}
                  </span>
                </div>
              </div>
            )}

            {/* Code Analysis (if available) */}
            {aiAnalysis.codeAnalysis && (
              <div className="p-6 mb-6 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                <h4 className="mb-3 text-lg font-semibold text-blue-800 dark:text-blue-200">
                  Code Quality Analysis
                </h4>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Lines of Code
                    </p>
                    <p className="text-xl font-bold text-blue-600">
                      {aiAnalysis.codeAnalysis.lines_of_code}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Functions
                    </p>
                    <p className="text-xl font-bold text-blue-600">
                      {aiAnalysis.codeAnalysis.functions_count}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Classes
                    </p>
                    <p className="text-xl font-bold text-blue-600">
                      {aiAnalysis.codeAnalysis.classes_count}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Comments
                    </p>
                    <p className="text-xl font-bold text-blue-600">
                      {aiAnalysis.codeAnalysis.comments_count}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Correctness Section */}
            {aiAnalysis.correctness && (
              <div className="p-6 mb-6 bg-green-50 dark:bg-green-900/20 rounded-xl">
                <div className="flex items-start space-x-3">
                  <ThumbsUp className="w-6 h-6 mt-1 text-green-600" />
                  <div>
                    <h4 className="text-lg font-semibold text-green-800 dark:text-green-200">
                      Answer Correctness
                    </h4>
                    <p className="mt-2 text-gray-700 dark:text-gray-300">
                      {aiAnalysis.correctness}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Concept Coverage */}
            {aiAnalysis.conceptCoverage && (
              <div className="p-6 mb-6 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                <div className="flex items-start space-x-3">
                  <Target className="w-6 h-6 mt-1 text-blue-600" />
                  <div>
                    <h4 className="text-lg font-semibold text-blue-800 dark:text-blue-200">
                      Concept Coverage
                    </h4>
                    <p className="mt-2 text-gray-700 dark:text-gray-300">
                      {aiAnalysis.conceptCoverage}
                    </p>
                    {aiAnalysis.coverage && (
                      <div className="mt-3">
                        <div className="flex justify-between mb-1">
                          <span className="text-sm text-gray-600 dark:text-gray-400">
                            Coverage
                          </span>
                          <span className="text-sm text-gray-600 dark:text-gray-400">
                            {Math.round(aiAnalysis.coverage)}%
                          </span>
                        </div>
                        <div className="w-full h-2 bg-gray-200 rounded-full">
                          <div
                            className="h-2 bg-blue-600 rounded-full"
                            style={{ width: `${aiAnalysis.coverage}%` }}
                          ></div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Weak Topics */}
            {aiAnalysis.weakTopics && aiAnalysis.weakTopics.length > 0 && (
              <div className="p-6 mb-6 bg-orange-50 dark:bg-orange-900/20 rounded-xl">
                <div className="flex items-start space-x-3">
                  <AlertTriangle className="w-6 h-6 mt-1 text-orange-600" />
                  <div>
                    <h4 className="text-lg font-semibold text-orange-800 dark:text-orange-200">
                      Topics to Improve
                    </h4>
                    <ul className="mt-2 space-y-2">
                      {aiAnalysis.weakTopics.map((topic, idx) => (
                        <li
                          key={idx}
                          className="flex items-center text-gray-700 dark:text-gray-300"
                        >
                          <span className="w-2 h-2 mr-2 bg-orange-500 rounded-full"></span>
                          {topic}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Missing Topics */}
            {aiAnalysis.missingTopics &&
              aiAnalysis.missingTopics.length > 0 && (
                <div className="p-6 mb-6 bg-red-50 dark:bg-red-900/20 rounded-xl">
                  <div className="flex items-start space-x-3">
                    <XCircle className="w-6 h-6 mt-1 text-red-600" />
                    <div>
                      <h4 className="text-lg font-semibold text-red-800 dark:text-red-200">
                        Missing Topics
                      </h4>
                      <ul className="mt-2 space-y-2">
                        {aiAnalysis.missingTopics.map((topic, idx) => (
                          <li
                            key={idx}
                            className="flex items-center text-gray-700 dark:text-gray-300"
                          >
                            <span className="w-2 h-2 mr-2 bg-red-500 rounded-full"></span>
                            {topic}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}

            {/* Suggestions */}
            {aiAnalysis.suggestions && aiAnalysis.suggestions.length > 0 && (
              <div className="p-6 mb-6 bg-purple-50 dark:bg-purple-900/20 rounded-xl">
                <div className="flex items-start space-x-3">
                  <Lightbulb className="w-6 h-6 mt-1 text-purple-600" />
                  <div>
                    <h4 className="text-lg font-semibold text-purple-800 dark:text-purple-200">
                      AI Suggestions
                    </h4>
                    <ul className="mt-2 space-y-2">
                      {aiAnalysis.suggestions.map((suggestion, idx) => (
                        <li
                          key={idx}
                          className="text-gray-700 dark:text-gray-300"
                        >
                          • {suggestion}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Detailed Feedback */}
            {aiAnalysis.detailedFeedback && (
              <div className="p-6 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                <div className="flex items-start space-x-3">
                  <FileText className="w-6 h-6 mt-1 text-gray-600" />
                  <div>
                    <h4 className="text-lg font-semibold text-gray-800 dark:text-white">
                      Detailed Feedback
                    </h4>
                    <p className="mt-2 text-gray-700 dark:text-gray-300">
                      {aiAnalysis.detailedFeedback}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="p-6 border-t border-gray-200 dark:border-gray-700">
            <button
              onClick={() => setShowAiFeedback(false)}
              className={`w-full px-6 py-3 font-semibold text-white transition-all duration-200 rounded-xl ${
                performanceLevel === "Good"
                  ? "bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                  : "bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700"
              }`}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderCourseSelector = () => {
    if (userCourses.length === 0) {
      return (
        <div className="p-12 text-center bg-white shadow-sm dark:bg-gray-800 rounded-xl">
          <BookOpen className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <h3 className="mb-2 text-xl font-semibold text-gray-700 dark:text-gray-300">
            No Courses Found
          </h3>
          <p className="mb-4 text-gray-500 dark:text-gray-400">
            {user?.role === "student"
              ? "You are not enrolled in any courses yet"
              : "You haven't created any courses yet"}
          </p>
          {user?.role !== "student" && (
            <Link to="/courses/create">
              <button className="px-6 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700">
                Create a Course
              </button>
            </Link>
          )}
        </div>
      );
    }

    return (
      <div className="p-6 bg-white shadow-sm dark:bg-gray-800 rounded-xl">
        <h2 className="mb-4 text-xl font-semibold text-gray-800 dark:text-white">
          Select a Course
        </h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {userCourses.map((course) => (
            <Link
              key={course._id}
              to={`/assignments?courseId=${course._id}`}
              className="p-4 transition-all duration-300 border rounded-lg hover:shadow-md dark:border-gray-700 hover:border-blue-500"
            >
              <h3 className="font-semibold text-gray-800 dark:text-white">
                {course.title}
              </h3>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                {course.code || "No code"}
              </p>
              <p className="mt-2 text-xs text-gray-400">
                {course.students?.length || 0} students
              </p>
            </Link>
          ))}
        </div>
      </div>
    );
  };

  const renderCreateEditModal = () => (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto bg-black bg-opacity-50">
      <div className="w-full max-w-4xl bg-white dark:bg-gray-800 rounded-xl shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 p-6 bg-white border-b dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
              {showEditModal ? "Edit Assignment" : "Create New Assignment"}
            </h2>
            <button
              onClick={() => {
                setShowCreateModal(false);
                setShowEditModal(false);
              }}
              className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            >
              <XCircle className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="p-6">
          <div className="mb-6 space-y-4">
            <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300">
              Basic Information
            </h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Title *
                </label>
                <input
                  type="text"
                  value={newAssignment.title}
                  onChange={(e) =>
                    setNewAssignment({
                      ...newAssignment,
                      title: e.target.value,
                    })
                  }
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  placeholder="Enter assignment title"
                />
              </div>
              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Assignment Type *
                </label>
                <select
                  value={newAssignment.type}
                  onChange={(e) =>
                    setNewAssignment({ ...newAssignment, type: e.target.value })
                  }
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                >
                  <option value="file">File Upload</option>
                  <option value="quiz">Quiz</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                Description
              </label>
              <textarea
                value={newAssignment.description}
                onChange={(e) =>
                  setNewAssignment({
                    ...newAssignment,
                    description: e.target.value,
                  })
                }
                rows="3"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                placeholder="Enter assignment description"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Due Date & Time *
                </label>
                <input
                  type="datetime-local"
                  value={newAssignment.dueDate}
                  onChange={(e) => {
                    const selectedDate = e.target.value;
                    if (selectedDate) {
                      const selectedDateTime = new Date(selectedDate);
                      const now = new Date();
                      now.setSeconds(0, 0);
                      if (selectedDateTime <= now) {
                        showToast.warning("Due date must be in the future");
                      }
                    }
                    setNewAssignment({
                      ...newAssignment,
                      dueDate: selectedDate,
                    });
                  }}
                  min={new Date().toISOString().slice(0, 16)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                />
              </div>
              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Total Points
                </label>
                <input
                  type="number"
                  value={newAssignment.points}
                  onChange={(e) =>
                    setNewAssignment({
                      ...newAssignment,
                      points: parseInt(e.target.value) || 100,
                    })
                  }
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  min="1"
                />
              </div>
            </div>

            {!courseId && (
              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Select Course *
                </label>
                <select
                  value={newAssignment.courseId}
                  onChange={(e) => {
                    setNewAssignment({
                      ...newAssignment,
                      courseId: e.target.value,
                    });
                  }}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                >
                  <option value="">Select a course</option>
                  {userCourses.map((course) => (
                    <option key={course._id} value={course._id}>
                      {course.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {newAssignment.type === "quiz" && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300">
                  Questions ({newAssignment.questions.length})
                </h3>

                <div className="p-6 border-2 border-gray-200 border-dashed rounded-xl dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50">
                  <h4 className="mb-4 font-semibold text-gray-700 dark:text-gray-300">
                    Add New Question
                  </h4>
                  <div className="space-y-4">
                    <div>
                      <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                        Question Text *
                      </label>
                      <input
                        type="text"
                        value={currentQuestion.text}
                        onChange={(e) =>
                          setCurrentQuestion({
                            ...currentQuestion,
                            text: e.target.value,
                          })
                        }
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-600 dark:border-gray-500 dark:text-white"
                        placeholder="Enter question text"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                          Question Type
                        </label>
                        <select
                          value={currentQuestion.type}
                          onChange={(e) =>
                            setCurrentQuestion({
                              ...currentQuestion,
                              type: e.target.value,
                            })
                          }
                          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-600 dark:border-gray-500 dark:text-white"
                        >
                          <option value="multiple-choice">
                            Multiple Choice
                          </option>
                          <option value="true-false">True/False</option>
                        </select>
                      </div>
                      <div>
                        <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                          Points *
                        </label>
                        <input
                          type="number"
                          value={currentQuestion.points}
                          onChange={(e) =>
                            setCurrentQuestion({
                              ...currentQuestion,
                              points: parseInt(e.target.value) || 1,
                            })
                          }
                          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-600 dark:border-gray-500 dark:text-white"
                          min="1"
                        />
                      </div>
                    </div>

                    {currentQuestion.type === "multiple-choice" && (
                      <div className="space-y-3">
                        <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                          Options *
                        </label>
                        <div className="space-y-2">
                          {currentQuestion.options.map((option, idx) => (
                            <div
                              key={idx}
                              className="flex items-center space-x-3"
                            >
                              <span className="w-8 text-sm font-medium text-gray-500">
                                {String.fromCharCode(65 + idx)})
                              </span>
                              <input
                                type="text"
                                value={option}
                                onChange={(e) =>
                                  handleOptionChange(idx, e.target.value)
                                }
                                className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-600 dark:border-gray-500 dark:text-white"
                                placeholder={`Option ${idx + 1}`}
                              />
                              {currentQuestion.options.length > 2 && (
                                <button
                                  type="button"
                                  onClick={() => removeOption(idx)}
                                  className="p-2 text-red-500 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={addOption}
                          className="text-sm font-medium text-blue-600 hover:text-blue-700"
                        >
                          + Add Option
                        </button>
                        <div className="mt-3">
                          <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                            Correct Answer *
                          </label>
                          <select
                            value={currentQuestion.correctAnswer}
                            onChange={(e) =>
                              setCurrentQuestion({
                                ...currentQuestion,
                                correctAnswer: e.target.value,
                              })
                            }
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 dark:bg-gray-600 dark:border-gray-500 dark:text-white"
                          >
                            <option value="">Select correct answer</option>
                            {currentQuestion.options.map((opt, idx) =>
                              opt.trim() ? (
                                <option key={idx} value={opt.trim()}>
                                  {String.fromCharCode(65 + idx)}: {opt}
                                </option>
                              ) : null
                            )}
                          </select>
                        </div>
                      </div>
                    )}

                    {currentQuestion.type === "true-false" && (
                      <div className="space-y-3">
                        <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                          Correct Answer *
                        </label>
                        <div className="flex space-x-4">
                          <label className="flex items-center space-x-2">
                            <input
                              type="radio"
                              name="true-false"
                              value="true"
                              checked={currentQuestion.correctAnswer === "true"}
                              onChange={(e) =>
                                setCurrentQuestion({
                                  ...currentQuestion,
                                  correctAnswer: e.target.value,
                                })
                              }
                              className="w-4 h-4 text-blue-600"
                            />
                            <span>True</span>
                          </label>
                          <label className="flex items-center space-x-2">
                            <input
                              type="radio"
                              name="true-false"
                              value="false"
                              checked={
                                currentQuestion.correctAnswer === "false"
                              }
                              onChange={(e) =>
                                setCurrentQuestion({
                                  ...currentQuestion,
                                  correctAnswer: e.target.value,
                                })
                              }
                              className="w-4 h-4 text-blue-600"
                            />
                            <span>False</span>
                          </label>
                        </div>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={addQuestion}
                      className="w-full px-6 py-3 font-semibold text-white transition-all duration-200 bg-blue-600 rounded-xl hover:bg-blue-700"
                    >
                      Add Question
                    </button>
                  </div>
                </div>

                {newAssignment.questions.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-semibold text-gray-700 dark:text-gray-300">
                      Added Questions ({newAssignment.questions.length})
                    </h4>
                    {newAssignment.questions.map((q, idx) => (
                      <div
                        key={idx}
                        className="p-4 border border-gray-200 rounded-xl hover:shadow-sm dark:border-gray-600"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <p className="font-semibold text-gray-800 dark:text-white">
                              {idx + 1}. {q.text}
                            </p>
                            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                              Type: {q.type.replace("-", " ")} | Points:{" "}
                              {q.points}
                            </p>
                            {q.correctAnswer && (
                              <p className="mt-1 text-sm font-medium text-green-600">
                                ✓ Correct: {q.correctAnswer}
                              </p>
                            )}
                          </div>
                          <button
                            onClick={() => removeQuestion(idx)}
                            className="p-2 text-red-500 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-col justify-end gap-3 pt-6 mt-8 border-t border-gray-200 sm:flex-row dark:border-gray-700">
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  setShowEditModal(false);
                  resetNewAssignment();
                }}
                className="px-6 py-3 font-medium text-gray-700 bg-gray-200 rounded-xl hover:bg-gray-250 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
              >
                Cancel
              </button>
              <button
                onClick={
                  showEditModal
                    ? handleUpdateAssignment
                    : handleCreateAssignment
                }
                disabled={!newAssignment.title || !newAssignment.dueDate}
                className="px-6 py-3 font-semibold text-white transition-all duration-200 shadow-lg bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-xl"
              >
                {showEditModal ? "Update Assignment" : "Create Assignment"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderSubmissionModal = () => {
    if (!selectedAssignment) return null;

    const isFileUpload = selectedAssignment.type === "file";
    const hasQuestions =
      selectedAssignment.questions && selectedAssignment.questions.length > 0;
    const isOverdue = new Date(selectedAssignment.dueDate) < new Date();

    // Check if student already submitted
    const alreadySubmitted = !!selectedAssignment.userSubmission;

    if (alreadySubmitted) {
      return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto bg-black bg-opacity-50">
          <div className="w-full max-w-md bg-white shadow-2xl dark:bg-gray-800 rounded-2xl">
            <div className="p-6 text-center">
              <CheckCircle className="w-16 h-16 mx-auto mb-4 text-green-500" />
              <h3 className="mb-2 text-xl font-bold text-gray-800 dark:text-white">
                Already Submitted
              </h3>
              <p className="mb-6 text-gray-600 dark:text-gray-400">
                You have already submitted this assignment. Multiple submissions
                are not allowed.
              </p>
              <button
                onClick={() => setShowSubmissionModal(false)}
                className="px-6 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (isOverdue) {
      return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto bg-black bg-opacity-50">
          <div className="w-full max-w-md bg-white shadow-2xl dark:bg-gray-800 rounded-2xl">
            <div className="p-6 text-center">
              <AlertCircle className="w-16 h-16 mx-auto mb-4 text-red-500" />
              <h3 className="mb-2 text-xl font-bold text-gray-800 dark:text-white">
                Assignment Overdue
              </h3>
              <p className="mb-6 text-gray-600 dark:text-gray-400">
                This assignment is past its due date and can no longer be
                submitted.
              </p>
              <button
                onClick={() => setShowSubmissionModal(false)}
                className="px-6 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      );
    }

    const hasValidSubmission = isFileUpload
      ? submissionData.file
      : hasQuestions
      ? Object.keys(submissionData.answers).length ===
        selectedAssignment.questions?.length
      : false;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto bg-black bg-opacity-50">
        <div className="w-full max-w-3xl bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-h-[90vh]">
          <div className="sticky top-0 p-6 bg-white border-b dark:border-gray-700 dark:bg-gray-800 rounded-t-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
                  {isFileUpload ? "Upload Assignment" : "Take Quiz"}
                </h2>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  {selectedAssignment.title}
                </p>
                <p className="mt-1 text-xs text-gray-400">
                  Due: {formatDate(selectedAssignment.dueDate)}
                </p>
              </div>
              <button
                onClick={() => setShowSubmissionModal(false)}
                className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>
          </div>

          <div className="p-6 max-h-[70vh] overflow-y-auto">
            {isFileUpload ? (
              <div className="space-y-6">
                <div className="p-12 text-center transition-colors border-2 border-gray-300 border-dashed rounded-2xl hover:border-blue-400 dark:border-gray-600 dark:bg-gray-700/50">
                  <input
                    type="file"
                    id="file-upload"
                    accept=".pdf,.doc,.docx,.zip,.txt,.py,.js,.java,.jsx,.html,.css"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <label
                    htmlFor="file-upload"
                    className="flex flex-col items-center justify-center cursor-pointer group"
                  >
                    <div className="p-4 mb-4 transition-colors bg-blue-100 rounded-2xl group-hover:bg-blue-200 dark:bg-blue-900/50">
                      <Upload className="w-12 h-12 text-blue-600 transition-transform group-hover:scale-110" />
                    </div>
                    <span className="mb-2 text-xl font-semibold text-gray-700 dark:text-gray-300 group-hover:text-blue-600">
                      {submissionData.file
                        ? submissionData.file.name
                        : "Click to upload or drag & drop"}
                    </span>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      Max 10MB - PDF, DOC, DOCX, ZIP, TXT, Python, JavaScript,
                      Java, HTML, CSS
                    </span>
                  </label>
                </div>
                {submissionData.file && (
                  <div className="p-4 border border-green-200 bg-green-50 rounded-xl dark:bg-green-900/20">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <CheckCircle className="w-6 h-6 text-green-500" />
                        <div>
                          <p className="font-medium text-green-800 dark:text-green-200">
                            {submissionData.file.name}
                          </p>
                          <p className="text-sm text-green-600 dark:text-green-300">
                            {(submissionData.file.size / 1024 / 1024).toFixed(
                              2
                            )}{" "}
                            MB
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() =>
                          setSubmissionData({ ...submissionData, file: null })
                        }
                        className="p-1 text-red-500 rounded-lg hover:bg-red-100"
                      >
                        <XCircle className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                )}
                {analyzing && (
                  <div className="p-6 text-center bg-purple-50 rounded-xl">
                    <div className="flex items-center justify-center space-x-3">
                      <div className="w-5 h-5 border-2 border-purple-600 rounded-full border-t-transparent animate-spin"></div>
                      <span className="text-purple-600">
                        AI is analyzing your assignment...
                      </span>
                    </div>
                  </div>
                )}
              </div>
            ) : !hasQuestions ? (
              <div className="py-12 text-center">
                <HelpCircle className="w-24 h-24 mx-auto mb-6 text-gray-300 dark:text-gray-600" />
                <h3 className="mb-2 text-2xl font-bold text-gray-700 dark:text-gray-300">
                  No Questions Available
                </h3>
                <p className="text-gray-500 dark:text-gray-400">
                  This quiz hasn't been set up with questions yet. Please check
                  back later.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex items-center justify-between p-4 border border-blue-200 bg-blue-50 rounded-xl dark:bg-blue-900/20">
                  <div className="flex items-center space-x-3">
                    <Zap className="w-5 h-5 text-blue-500" />
                    <span className="font-medium text-blue-800 dark:text-blue-200">
                      Auto-grading enabled
                    </span>
                  </div>
                  <span className="text-sm text-blue-600 dark:text-blue-300">
                    {selectedAssignment.points} points total
                  </span>
                </div>
                {selectedAssignment.questions.map((question, index) => (
                  <div
                    key={question._id || index}
                    className="p-6 transition-all bg-white border border-gray-200 shadow-sm rounded-xl hover:shadow-md dark:border-gray-600 dark:bg-gray-700"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <h4 className="text-lg font-semibold text-gray-800 dark:text-white">
                        Q{index + 1}. {question.text}
                      </h4>
                      <span className="px-3 py-1 text-sm font-medium text-purple-800 bg-purple-100 rounded-full dark:bg-purple-900 dark:text-purple-200">
                        {question.points} pts
                      </span>
                    </div>

                    {question.type === "multiple-choice" ? (
                      <div className="space-y-2">
                        {question.options?.map((option, optIndex) => (
                          <label
                            key={optIndex}
                            className="flex items-center p-3 transition-all border-2 border-transparent cursor-pointer rounded-xl hover:bg-gray-50 dark:hover:bg-gray-600/50"
                          >
                            <input
                              type="radio"
                              name={`question-${index}`}
                              value={option}
                              checked={
                                submissionData.answers[
                                  question._id || index
                                ] === option
                              }
                              onChange={(e) =>
                                handleQuizAnswer(
                                  question._id || index,
                                  e.target.value
                                )
                              }
                              className="w-5 h-5 text-blue-600 border-gray-300 focus:ring-blue-500"
                            />
                            <span className="ml-3 text-gray-700 dark:text-gray-300">
                              {option}
                            </span>
                          </label>
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <label className="flex items-center p-3 transition-all border-2 border-transparent cursor-pointer rounded-xl hover:bg-gray-50 dark:hover:bg-gray-600/50">
                          <input
                            type="radio"
                            name={`question-${index}`}
                            value="true"
                            checked={
                              submissionData.answers[question._id || index] ===
                              "true"
                            }
                            onChange={(e) =>
                              handleQuizAnswer(
                                question._id || index,
                                e.target.value
                              )
                            }
                            className="w-5 h-5 text-blue-600 border-gray-300 focus:ring-blue-500"
                          />
                          <span className="ml-3 text-gray-700 dark:text-gray-300">
                            True
                          </span>
                        </label>
                        <label className="flex items-center p-3 transition-all border-2 border-transparent cursor-pointer rounded-xl hover:bg-gray-50 dark:hover:bg-gray-600/50">
                          <input
                            type="radio"
                            name={`question-${index}`}
                            value="false"
                            checked={
                              submissionData.answers[question._id || index] ===
                              "false"
                            }
                            onChange={(e) =>
                              handleQuizAnswer(
                                question._id || index,
                                e.target.value
                              )
                            }
                            className="w-5 h-5 text-blue-600 border-gray-300 focus:ring-blue-500"
                          />
                          <span className="ml-3 text-gray-700 dark:text-gray-300">
                            False
                          </span>
                        </label>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-col gap-3 pt-6 mt-8 border-t border-gray-200 sm:flex-row dark:border-gray-700">
              <button
                onClick={() => setShowSubmissionModal(false)}
                className="flex-1 px-6 py-3 font-medium text-gray-700 bg-gray-200 rounded-xl hover:bg-gray-250 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitAssignment}
                disabled={
                  !hasValidSubmission ||
                  (!isFileUpload && !hasQuestions) ||
                  analyzing
                }
                className={`flex-1 px-6 py-3 font-semibold rounded-xl transition-all duration-200 shadow-lg ${
                  hasValidSubmission &&
                  (isFileUpload || hasQuestions) &&
                  !analyzing
                    ? "bg-gradient-to-r from-green-600 to-green-700 text-white hover:from-green-700 hover:to-green-800 hover:shadow-xl hover:scale-[1.02]"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }`}
              >
                <Check className="inline w-5 h-5 mr-2" />
                {analyzing
                  ? "Analyzing..."
                  : `Submit ${isFileUpload ? "Assignment" : "Quiz"}`}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderGradingModal = () => (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto bg-black bg-opacity-50">
      <div className="w-full max-w-5xl bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-h-[90vh]">
        <div className="sticky top-0 p-6 bg-white border-b dark:border-gray-700 dark:bg-gray-800 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
              Grade Submissions: {selectedAssignment?.title}
            </h2>
            <button
              onClick={() => {
                setShowGradingModal(false);
                setSelectedSubmission(null);
              }}
              className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 rounded-xl hover:bg-gray-100"
            >
              <XCircle className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto max-h-[70vh]">
          {selectedSubmission ? (
            <div>
              <button
                onClick={() => setSelectedSubmission(null)}
                className="inline-flex items-center px-4 py-2 mb-6 space-x-2 text-blue-600 border border-blue-200 bg-blue-50 rounded-xl hover:bg-blue-100 dark:bg-blue-900/30"
              >
                <ChevronRight className="w-4 h-4 rotate-180" />
                <span>Back to all submissions</span>
              </button>

              <div className="space-y-6">
                <div className="flex items-center justify-between p-6 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 rounded-2xl">
                  <div>
                    <h3 className="text-xl font-bold text-gray-800 dark:text-white">
                      {selectedSubmission.studentName || "Unknown Student"}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Submitted: {formatDate(selectedSubmission.submittedAt)}
                    </p>
                  </div>
                  <div className="text-right">
                    {selectedSubmission.grade ? (
                      <div className="p-3 bg-green-100 rounded-xl dark:bg-green-900/30">
                        <span className="text-2xl font-bold text-green-800 dark:text-green-200">
                          {selectedSubmission.grade.score}/
                          {selectedAssignment?.points || 100}
                        </span>
                      </div>
                    ) : (
                      <span className="px-3 py-1 text-sm font-medium text-yellow-800 bg-yellow-100 rounded-full dark:bg-yellow-900 dark:text-yellow-200">
                        Pending Review
                      </span>
                    )}
                  </div>
                </div>

                {selectedAssignment.type === "file" ? (
                  <div className="p-8 border-2 border-gray-200 border-dashed rounded-2xl dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50">
                    <div className="text-center">
                      <Download className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                      <a
                        href={selectedSubmission.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center px-6 py-3 font-semibold text-white transition-all bg-blue-600 rounded-xl hover:bg-blue-700"
                      >
                        <Download className="w-5 h-5 mr-2" />
                        Download & Review File
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {selectedAssignment.questions?.map((q, idx) => {
                      const studentAnswer =
                        selectedSubmission.answers?.[q._id || idx];
                      const isCorrect = q.correctAnswer === studentAnswer;
                      return (
                        <div
                          key={idx}
                          className="p-6 border rounded-xl dark:border-gray-600"
                        >
                          <div className="flex items-start justify-between mb-4">
                            <h4 className="text-lg font-semibold text-gray-800 dark:text-white">
                              Q{idx + 1}. {q.text}
                            </h4>
                            <span
                              className={`px-3 py-1 text-sm font-semibold rounded-full ${
                                isCorrect
                                  ? "bg-green-100 text-green-800"
                                  : "bg-red-100 text-red-800"
                              }`}
                            >
                              {isCorrect ? "✓ Correct" : "✗ Incorrect"}
                            </span>
                          </div>
                          <div className="p-4 space-y-2 bg-gray-50 rounded-xl dark:bg-gray-700/50">
                            <p>
                              <strong>Student Answer:</strong>{" "}
                              {studentAnswer || "No answer"}
                            </p>
                            {q.correctAnswer && (
                              <p className="text-sm">
                                <strong>Correct:</strong>{" "}
                                <span className="px-2 py-1 font-mono text-green-800 bg-green-100 rounded">
                                  {q.correctAnswer}
                                </span>
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="p-6 border-2 border-yellow-200 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-2xl">
                  <h4 className="mb-4 text-xl font-bold text-gray-800 dark:text-white">
                    Assign Final Grade
                  </h4>
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <div>
                      <label className="block mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                        Score (out of {selectedAssignment.points || 100})
                      </label>
                      <input
                        type="range"
                        min="0"
                        max={selectedAssignment.points || 100}
                        value={gradeData.score}
                        onChange={(e) =>
                          setGradeData({
                            ...gradeData,
                            score: parseInt(e.target.value),
                          })
                        }
                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                      />
                      <div className="flex justify-between mt-2 text-sm text-gray-500">
                        <span>0</span>
                        <span className="font-bold text-blue-600">
                          {gradeData.score}
                        </span>
                        <span>{selectedAssignment.points || 100}</span>
                      </div>
                    </div>
                    <div>
                      <label className="block mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                        Final Score
                      </label>
                      <input
                        type="number"
                        value={gradeData.score}
                        onChange={(e) =>
                          setGradeData({
                            ...gradeData,
                            score: parseInt(e.target.value),
                          })
                        }
                        className="w-full p-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        min="0"
                        max={selectedAssignment.points || 100}
                      />
                    </div>
                  </div>
                  <div className="mt-4">
                    <label className="block mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                      Feedback (Optional)
                    </label>
                    <textarea
                      value={gradeData.feedback}
                      onChange={(e) =>
                        setGradeData({ ...gradeData, feedback: e.target.value })
                      }
                      rows="3"
                      className="w-full p-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      placeholder="Provide detailed feedback to help the student improve..."
                    />
                  </div>
                  <button
                    onClick={handleGradeSubmission}
                    className="w-full px-8 py-4 mt-6 text-lg font-bold text-white transition-all duration-200 shadow-xl bg-gradient-to-r from-green-600 to-green-700 rounded-2xl hover:from-green-700 hover:to-green-800"
                  >
                    <Award className="inline w-6 h-6 mr-2" />
                    Submit Grade & Feedback
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {submissions.length === 0 ? (
                <div className="py-12 text-center">
                  <Users className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                  <h3 className="mb-2 text-xl font-semibold text-gray-700">
                    No submissions yet
                  </h3>
                  <p className="text-gray-500">
                    Students will appear here once they submit their work.
                  </p>
                </div>
              ) : (
                submissions.map((sub, idx) => (
                  <div
                    key={sub._id || idx}
                    className="p-6 transition-all border border-gray-200 cursor-pointer rounded-xl hover:shadow-lg hover:border-blue-300 group"
                    onClick={() => setSelectedSubmission(sub)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center mb-2 space-x-3">
                          <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl">
                            <GraduationCap className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <p className="text-lg font-bold text-gray-800 group-hover:text-blue-600">
                              {sub.studentName || `Student ${idx + 1}`}
                            </p>
                            <p className="text-sm text-gray-500">
                              {formatDate(sub.submittedAt)} •{" "}
                              {sub.type === "file" ? "File Upload" : "Quiz"}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        {sub.grade ? (
                          <div className="px-4 py-2 text-sm font-semibold text-green-800 bg-green-100 rounded-full">
                            {sub.grade.score}/
                            {selectedAssignment?.points || 100}
                          </div>
                        ) : (
                          <div className="px-4 py-2 text-sm font-semibold text-yellow-800 bg-yellow-100 rounded-full">
                            Needs Review
                          </div>
                        )}
                        <Eye className="w-6 h-6 text-gray-400 group-hover:text-blue-500" />
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderAnalyticsModal = () => {
    if (!analyticsData) return null;

    const passRate = analyticsData.passRate || 0;
    const avgScore = analyticsData.averageScore || 0;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto bg-black bg-opacity-50">
        <div className="w-full max-w-6xl bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-h-[95vh]">
          <div className="sticky top-0 p-6 text-white bg-gradient-to-r from-purple-600 to-indigo-600 rounded-t-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">Analytics Dashboard</h2>
                <p className="text-purple-100">{analyticsData.title}</p>
              </div>
              <button
                onClick={() => setShowAnalytics(false)}
                className="p-2 transition-colors hover:bg-white/20 rounded-xl"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>
          </div>

          <div className="p-6 overflow-y-auto max-h-[75vh]">
            <div className="grid grid-cols-1 gap-6 mb-8 md:grid-cols-2 lg:grid-cols-4">
              <div className="p-6 border-l-4 border-blue-500 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl">
                <div className="flex items-center">
                  <Users className="w-10 h-10 p-3 mr-4 bg-blue-200 rounded-2xl" />
                  <div>
                    <p className="text-sm font-medium text-blue-700">
                      Total Students
                    </p>
                    <p className="text-3xl font-bold text-blue-900">
                      {analyticsData.totalStudents || 0}
                    </p>
                  </div>
                </div>
              </div>
              <div className="p-6 border-l-4 border-green-500 bg-gradient-to-br from-green-50 to-green-100 rounded-xl">
                <div className="flex items-center">
                  <Award className="w-10 h-10 p-3 mr-4 bg-green-200 rounded-2xl" />
                  <div>
                    <p className="text-sm font-medium text-green-700">
                      Avg Score
                    </p>
                    <p className="text-3xl font-bold text-green-900">
                      {avgScore.toFixed(1)}%
                    </p>
                  </div>
                </div>
              </div>
              <div className="p-6 border-l-4 border-purple-500 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl">
                <div className="flex items-center">
                  <CheckCircle className="w-10 h-10 p-3 mr-4 bg-purple-200 rounded-2xl" />
                  <div>
                    <p className="text-sm font-medium text-purple-700">
                      Submitted
                    </p>
                    <p className="text-3xl font-bold text-purple-900">
                      {analyticsData.submittedCount || 0}/
                      {analyticsData.totalStudents || 0}
                    </p>
                  </div>
                </div>
              </div>
              <div className="p-6 border-l-4 bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-500 rounded-xl">
                <div className="flex items-center">
                  <TrendingUp className="w-10 h-10 p-3 mr-4 bg-emerald-200 rounded-2xl" />
                  <div>
                    <p className="text-sm font-medium text-emerald-700">
                      Pass Rate
                    </p>
                    <p className="text-3xl font-bold text-emerald-900">
                      {passRate.toFixed(1)}%
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {weakStudents.length > 0 && (
              <div className="p-8 mb-8 border-2 border-red-200 bg-gradient-to-br from-red-50 to-rose-100 rounded-2xl">
                <div className="flex items-start mb-6 space-x-4">
                  <div className="p-3 bg-red-200 rounded-2xl">
                    <AlertTriangle className="w-8 h-8 text-red-600" />
                  </div>
                  <div>
                    <h3 className="mb-2 text-2xl font-bold text-red-900">
                      {weakStudents.length} Students Need Attention
                    </h3>
                    <p className="text-red-800">
                      These students scored below 60% average. Consider extra
                      support.
                    </p>
                  </div>
                </div>
                <div className="space-y-3 overflow-y-auto max-h-64">
                  {weakStudents.slice(0, 8).map((student, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-4 transition-all bg-white shadow-sm rounded-xl hover:shadow-md"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-r from-red-400 to-red-500 rounded-2xl">
                          <UserX className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-800">
                            {student.name}
                          </p>
                          <p className="text-sm text-red-600">
                            {(
                              (student.totalScore / student.totalPoints) *
                              100
                            ).toFixed(1)}
                            % avg
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-2xl font-bold text-red-600">
                          {Math.round(student.totalScore)}/
                          {Math.round(student.totalPoints)}
                        </span>
                      </div>
                    </div>
                  ))}
                  {weakStudents.length > 8 && (
                    <p className="py-4 text-sm text-center text-gray-500">
                      +{weakStudents.length - 8} more students
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
        <div className="p-12 text-center">
          <div className="w-20 h-20 mx-auto mb-6 border-4 border-blue-200 rounded-full border-t-blue-600 animate-spin"></div>
          <p className="text-xl font-semibold text-gray-600 dark:text-gray-400">
            Loading assignments...
          </p>
        </div>
      </div>
    );
  }

  if (!courseId) {
    return (
      <div className="min-h-screen px-4 py-12 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
        <div className="mx-auto max-w-7xl">{renderCourseSelector()}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 py-8 bg-gradient-to-br from-gray-50 via-white to-gray-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-4 mb-12 lg:flex-row lg:items-center">
          <div>
            <h1 className="mb-3 text-4xl font-black text-transparent md:text-5xl bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text dark:from-gray-100 dark:to-gray-300">
              Assignments & Quizzes
            </h1>
            <p className="max-w-2xl text-xl leading-relaxed text-gray-600 dark:text-gray-400">
              {user?.role === "student"
                ? "Complete your assignments, take quizzes, and track your progress with AI-powered feedback"
                : "Create assignments, monitor submissions, and analyze student performance with AI-powered insights"}
            </p>
          </div>
          {user?.role !== "student" && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="group flex items-center px-8 py-4 space-x-3 text-white font-bold bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 rounded-2xl shadow-2xl hover:shadow-3xl hover:scale-[1.02] transform transition-all duration-300"
            >
              <Plus className="w-6 h-6 transition-transform group-hover:scale-110" />
              <span>Create Assignment</span>
            </button>
          )}
        </div>

        <div className="p-8 mb-8 border shadow-xl bg-white/80 backdrop-blur-xl border-gray-200/50 rounded-3xl dark:bg-gray-800/50">
          <div className="flex flex-col items-stretch gap-4 lg:flex-row lg:items-center">
            <div className="relative flex-1 group">
              <Search className="absolute w-6 h-6 text-gray-400 transition-colors -translate-y-1/2 left-4 top-1/2 group-focus-within:text-blue-500" />
              <input
                type="text"
                placeholder="Search assignments by title or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full py-4 pr-6 text-lg placeholder-gray-500 border border-0 shadow-lg pl-14 bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm rounded-2xl focus:ring-4 focus:ring-blue-500/20 focus:bg-white dark:focus:bg-gray-700"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 space-x-3">
              <div className="flex items-center px-4 py-3 space-x-2 bg-gray-100 rounded-2xl dark:bg-gray-700">
                <Filter className="w-5 h-5 text-gray-500" />
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="p-0 text-sm font-medium bg-transparent border-0 focus:ring-0"
                >
                  <option value="all">All Types</option>
                  <option value="file">📎 File Upload</option>
                  <option value="quiz">📝 Quiz</option>
                </select>
              </div>

              <div className="flex items-center px-4 py-3 space-x-2 bg-gray-100 rounded-2xl dark:bg-gray-700">
                <Filter className="w-5 h-5 text-gray-500" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="p-0 text-sm font-medium bg-transparent border-0 focus:ring-0"
                >
                  <option value="all">All Status</option>
                  <option value="pending">⏳ Pending</option>
                  <option value="submitted">📤 Submitted</option>
                  <option value="graded">✅ Graded</option>
                  <option value="overdue">⚠️ Overdue</option>
                </select>
              </div>

              <div className="flex items-center px-4 py-3 space-x-2 bg-gray-100 rounded-2xl dark:bg-gray-700">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Sort:
                </span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="p-0 text-sm font-medium bg-transparent border-0 focus:ring-0"
                >
                  <option value="dueDate">📅 Due Date</option>
                  <option value="title">📝 Title</option>
                  <option value="status">📊 Status</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 mb-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="p-8 text-white transition-all duration-300 shadow-2xl cursor-pointer group bg-gradient-to-br from-indigo-500 to-blue-600 rounded-3xl hover:shadow-3xl hover:-translate-y-2">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-indigo-100">Total Assignments</p>
                <p className="mt-2 text-4xl font-black">{assignments.length}</p>
              </div>
              <FileText className="w-16 h-16 p-4 transition-transform bg-white/20 rounded-2xl group-hover:rotate-6" />
            </div>
          </div>
          <div className="p-8 text-white transition-all duration-300 shadow-2xl cursor-pointer group bg-gradient-to-br from-emerald-500 to-teal-600 rounded-3xl hover:shadow-3xl hover:-translate-y-2">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-emerald-100">Submitted</p>
                <p className="mt-2 text-4xl font-black">
                  {assignments.filter((a) => a.userSubmission).length}
                </p>
              </div>
              <CheckCircle className="w-16 h-16 p-4 transition-transform bg-white/20 rounded-2xl group-hover:scale-110" />
            </div>
          </div>
          <div className="p-8 text-white transition-all duration-300 shadow-2xl cursor-pointer group bg-gradient-to-br from-amber-500 to-orange-500 rounded-3xl hover:shadow-3xl hover:-translate-y-2">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-amber-100">Pending</p>
                <p className="mt-2 text-4xl font-black">
                  {
                    assignments.filter(
                      (a) =>
                        !a.userSubmission && new Date(a.dueDate) > new Date()
                    ).length
                  }
                </p>
              </div>
              <Clock className="w-16 h-16 p-4 transition-transform bg-white/20 rounded-2xl group-hover:rotate-180" />
            </div>
          </div>
          <div className="p-8 text-white transition-all duration-300 shadow-2xl cursor-pointer group bg-gradient-to-br from-red-500 to-rose-600 rounded-3xl hover:shadow-3xl hover:-translate-y-2">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-red-100">Overdue</p>
                <p className="mt-2 text-4xl font-black">
                  {
                    assignments.filter(
                      (a) =>
                        !a.userSubmission && new Date(a.dueDate) < new Date()
                    ).length
                  }
                </p>
              </div>
              <AlertCircle className="w-16 h-16 p-4 bg-white/20 rounded-2xl group-hover:animate-pulse" />
            </div>
          </div>
        </div>

        {filteredAssignments.length === 0 ? (
          <div className="py-24 text-center">
            <FileText className="w-24 h-24 mx-auto mb-8 text-gray-300" />
            <h3 className="mb-4 text-3xl font-bold text-gray-800">
              No assignments found
            </h3>
            <p className="max-w-md mx-auto mb-8 text-xl text-gray-500">
              {searchTerm
                ? "Try adjusting your search or filters"
                : user?.role === "student"
                ? "No assignments available for this course yet"
                : "Create your first assignment to get started"}
            </p>
            {user?.role !== "student" && !searchTerm && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="px-10 py-4 text-xl font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl shadow-2xl hover:shadow-3xl hover:scale-[1.05] transform transition-all duration-300"
              >
                <Plus className="inline w-6 h-6 mr-2" />
                Create First Assignment
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 2xl:grid-cols-3">
            {filteredAssignments.map((assignment) => {
              const Status = getStatusInfo(assignment);
              const StatusIcon = Status.icon;

              return (
                <div
                  key={assignment._id}
                  className="overflow-hidden transition-all duration-500 border shadow-xl group bg-white/70 backdrop-blur-xl dark:bg-gray-800/70 border-gray-200/50 rounded-3xl hover:shadow-2xl hover:-translate-y-2 hover:border-blue-300/50"
                >
                  <div className="p-8">
                    <div className="flex items-start justify-between mb-6">
                      <div className="flex-1 pr-6">
                        <div className="flex items-start mb-4 space-x-4">
                          <div className="p-3 transition-transform shadow-lg bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl group-hover:scale-105">
                            {getAssignmentIcon(assignment.type)}
                          </div>
                          <div className="flex-1">
                            <h2 className="text-2xl font-black text-gray-900 transition-colors group-hover:text-blue-600 dark:text-white">
                              {assignment.title}
                            </h2>
                            <div
                              className={`inline-flex items-center space-x-2 px-4 py-2 rounded-2xl text-sm font-bold mt-2 shadow-lg ${Status.bgClass} ${Status.textClass}`}
                            >
                              <StatusIcon className="w-4 h-4" />
                              <span>{Status.label}</span>
                            </div>
                          </div>
                        </div>

                        <p className="mb-8 leading-relaxed text-gray-600 dark:text-gray-300 line-clamp-3">
                          {assignment.description}
                        </p>

                        <div className="grid grid-cols-2 gap-4 mb-8 md:grid-cols-4">
                          <div className="flex items-center p-3 space-x-2 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                            <Calendar className="w-5 h-5 text-gray-500" />
                            <span className="font-semibold text-gray-900 dark:text-white">
                              {formatDate(assignment.dueDate)}
                            </span>
                          </div>
                          <div className="flex items-center p-3 space-x-2 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                            <Clock className="w-5 h-5 text-gray-500" />
                            <span className="font-semibold text-gray-900 dark:text-white">
                              {getRelativeTime(assignment.dueDate)}
                            </span>
                          </div>
                          <div className="flex items-center p-3 space-x-2 bg-emerald-50 dark:bg-emerald-900/30 rounded-xl">
                            <Award className="w-5 h-5 text-emerald-600" />
                            <span className="font-bold text-emerald-800 dark:text-emerald-200">
                              {assignment.points} pts
                            </span>
                          </div>
                          {assignment.submissionsCount > 0 &&
                            user?.role !== "student" && (
                              <div className="flex items-center p-3 space-x-2 bg-purple-50 dark:bg-purple-900/30 rounded-xl">
                                <Users className="w-5 h-5 text-purple-600" />
                                <span className="font-semibold text-purple-800 dark:text-purple-200">
                                  {assignment.submissionsCount} submissions
                                </span>
                              </div>
                            )}
                        </div>

                        {/* AI Analysis Badge */}
                        {assignment.userSubmission?.aiAnalysis && (
                          <div className="p-3 mb-4 bg-gradient-to-r from-purple-50 to-indigo-50 rounded-xl">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-2">
                                <Brain className="w-4 h-4 text-purple-600" />
                                <span className="text-sm font-medium text-purple-800">
                                  AI Analyzed
                                </span>
                              </div>
                              <button
                                onClick={() => {
                                  setAiAnalysis(
                                    assignment.userSubmission.aiAnalysis
                                  );
                                  setShowAiFeedback(true);
                                }}
                                className="text-xs text-purple-600 hover:text-purple-800"
                              >
                                View Analysis →
                              </button>
                            </div>
                          </div>
                        )}

                        {assignment.userSubmission?.grade &&
                          user?.role === "student" && (
                            <div className="p-6 mb-6 text-white shadow-2xl bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-2xl">
                              <div className="flex items-center justify-between">
                                <span className="text-lg font-bold">
                                  Your Score
                                </span>
                                <div className="text-right">
                                  <div className="text-3xl font-black">
                                    {assignment.userSubmission.grade.score}/
                                    {assignment.points}
                                  </div>
                                  <div className="text-sm opacity-90">
                                    {(
                                      (assignment.userSubmission.grade.score /
                                        assignment.points) *
                                      100
                                    ).toFixed(0)}
                                    %
                                  </div>
                                </div>
                              </div>
                              {assignment.userSubmission.grade.feedback && (
                                <p className="p-3 mt-4 text-sm bg-white/20 rounded-xl">
                                  "{assignment.userSubmission.grade.feedback}"
                                </p>
                              )}
                            </div>
                          )}
                      </div>

                      <div className="sticky flex flex-col self-start ml-6 space-y-3 top-8">
                        {user?.role !== "student" ? (
                          <>
                            <button
                              onClick={() => handleViewAnalytics(assignment)}
                              className="p-4 text-purple-700 transition-all bg-purple-100 shadow-lg hover:bg-purple-200 rounded-2xl hover:shadow-xl hover:scale-105 group"
                              title="Analytics"
                            >
                              <BarChart3 className="w-6 h-6 transition-transform group-hover:scale-110" />
                            </button>
                            <button
                              onClick={() => handleViewSubmissions(assignment)}
                              className="p-4 transition-all shadow-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-700 rounded-2xl hover:shadow-xl hover:scale-105 group"
                              title="Grade Submissions"
                            >
                              <Users className="w-6 h-6 transition-transform group-hover:scale-110" />
                            </button>
                            <button
                              onClick={() => loadAssignmentForEdit(assignment)}
                              className="p-4 text-blue-700 transition-all bg-blue-100 shadow-lg hover:bg-blue-200 rounded-2xl hover:shadow-xl hover:scale-105 group"
                              title="Edit"
                            >
                              <Edit className="w-6 h-6 transition-transform group-hover:scale-110" />
                            </button>
                            <button
                              onClick={() =>
                                handleDeleteAssignment(assignment._id)
                              }
                              className="p-4 text-red-700 transition-all bg-red-100 shadow-lg hover:bg-red-200 rounded-2xl hover:shadow-xl hover:scale-105 group"
                              title="Delete"
                            >
                              <Trash2 className="w-6 h-6 transition-transform group-hover:scale-110" />
                            </button>
                          </>
                        ) : (
                          <>
                            {assignment.userSubmission ? (
                              <div className="flex flex-col items-center p-6 text-white shadow-2xl group bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl">
                                <CheckCircle className="w-8 h-8 mb-1 transition-transform group-hover:scale-110" />
                                <span className="text-xs font-bold">
                                  Submitted
                                </span>
                                {assignment.userSubmission.grade && (
                                  <span className="mt-1 text-xs opacity-90">
                                    {assignment.userSubmission.grade.score}/
                                    {assignment.points}
                                  </span>
                                )}
                              </div>
                            ) : (
                              <div className="space-y-2">
                                <button
                                  onClick={() => {
                                    console.log(
                                      "🎯 Opening submission modal for:",
                                      assignment.title
                                    );
                                    setSelectedAssignment(assignment);
                                    setShowSubmissionModal(true);
                                  }}
                                  className="flex flex-col items-center w-24 h-24 p-4 text-white transition-all shadow-2xl group bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl hover:shadow-3xl hover:scale-105"
                                  title={
                                    assignment.type === "file"
                                      ? "Upload File"
                                      : "Take Quiz"
                                  }
                                >
                                  {assignment.type === "file" ? (
                                    <FileUp className="w-8 h-8 mb-1 transition-transform group-hover:scale-110" />
                                  ) : (
                                    <HelpCircle className="w-8 h-8 mb-1 transition-transform group-hover:scale-110" />
                                  )}
                                  <span className="text-xs font-bold">
                                    {assignment.type === "file"
                                      ? "Upload File"
                                      : "Take Quiz"}
                                  </span>
                                </button>
                                {new Date(assignment.dueDate) < new Date() && (
                                  <div className="text-xs font-semibold text-center text-red-500">
                                    ⚠️ Overdue
                                  </div>
                                )}
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {showCreateModal && renderCreateEditModal()}
        {showEditModal && renderCreateEditModal()}
        {showSubmissionModal && renderSubmissionModal()}
        {showGradingModal && renderGradingModal()}
        {showAnalytics && renderAnalyticsModal()}
        {showAiFeedback && renderAIFeedbackModal()}
      </div>
    </div>
  );
};

export default AssignmentsPage;
