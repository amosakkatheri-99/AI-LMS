import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  getAttendance,
  markAttendance,
  getAttendanceStats,
} from "../../api/attendanceApi";
import { getCourses } from "../../api/courseApi";
import { getCourseStudents } from "../../api/enrollmentApi";
import { useAuth } from "../../hooks/useAuth";
import {
  Calendar,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  Search,
  TrendingUp,
  UserCheck,
  UserX,
  DownloadCloud,
  RefreshCw,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  X,
  Filter,
  Users,
  BookOpen,
  CalendarDays,
  CheckSquare,
  GraduationCap,
  BarChart3,
  PieChart,
  LineChart,
  Bell,
  Menu,
  Moon,
  Sun,
  User,
  Target,
  Activity,
} from "lucide-react";
import {
  BarChart,
  Bar,
  PieChart as RePieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart as ReLineChart,
  Line,
  AreaChart,
  Area,
} from "recharts";
import { formatDate } from "../../utils/helper";
import { showToast } from "../../utils/toast";

export default function Attendance() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [records, setRecords] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCourse, setSelectedCourse] = useState("all");
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState("table");
  const [stats, setStats] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [tempStatus, setTempStatus] = useState(null);
  const [dateRange, setDateRange] = useState("week");
  const [error, setError] = useState("");
  const [darkMode, setDarkMode] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedView, setSelectedView] = useState("overview");

  // Mark Attendance Modal States
  const [showMarkModal, setShowMarkModal] = useState(false);
  const [markingDate, setMarkingDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [selectedCourseForMarking, setSelectedCourseForMarking] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [loadingStudents, setLoadingStudents] = useState(false);

  useEffect(() => {
    fetchData();
  }, [selectedCourse, selectedDate, dateRange]);
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      // Fetch courses
      const coursesRes = await getCourses();
      console.log("Courses response:", coursesRes);

      if (coursesRes?.data && Array.isArray(coursesRes.data)) {
        setCourses(coursesRes.data);
      } else if (Array.isArray(coursesRes)) {
        setCourses(coursesRes);
      } else {
        setCourses([]);
      }

      // IMPORTANT: Fetch attendance records with current filters
      const params = {
        courseId: selectedCourse !== "all" ? selectedCourse : undefined,
        date: selectedDate, // This should be the current selected date
        range: dateRange,
      };

      console.log("📊 Fetching attendance with params:", params);

      const attendanceRes = await getAttendance(params);
      console.log("📥 Attendance response:", attendanceRes);

      // Handle different response structures
      if (attendanceRes?.success && attendanceRes.data) {
        // If response has attendance array
        if (attendanceRes.data.attendance) {
          setRecords(attendanceRes.data.attendance);
          if (attendanceRes.data.summary) {
            setStats(attendanceRes.data.summary);
          }
        } else {
          setRecords(attendanceRes.data || []);
        }
      } else if (Array.isArray(attendanceRes)) {
        setRecords(attendanceRes);
      } else if (attendanceRes?.data && Array.isArray(attendanceRes.data)) {
        setRecords(attendanceRes.data);
      } else {
        setRecords([]);
      }

      // Fetch stats separately if needed
      if (selectedCourse !== "all" && records.length > 0) {
        try {
          const statsRes = await getAttendanceStats({
            courseId: selectedCourse,
            range: dateRange,
          });

          if (statsRes?.success && statsRes.data) {
            setStats((prevStats) => ({
              ...prevStats,
              ...statsRes.data,
            }));
          }
        } catch (statsError) {
          console.log("Stats not available for this course");
        }
      }
    } catch (error) {
      console.error("Error fetching attendance data:", error);
      setError("Failed to load attendance data");
      showToast.error("Failed to load attendance data");
    } finally {
      setLoading(false);
    }
  };
  const handleStatusUpdate = async (recordId, newStatus) => {
    try {
      await markAttendance({ recordId, status: newStatus });
      showToast.success("Attendance updated successfully");
      fetchData();
      setEditingId(null);
      setTempStatus(null);
    } catch (error) {
      console.error("Error updating attendance:", error);
      showToast.error("Failed to update attendance");
    }
  };

  const fetchStudentsForMarking = async (courseId) => {
    if (!courseId) return;

    try {
      setLoadingStudents(true);
      console.log("🔍 Fetching students for course:", courseId);

      const response = await getCourseStudents(courseId);
      console.log("📥 Raw API Response:", response);

      // Extract students array based on response structure
      let studentsList = [];

      if (Array.isArray(response)) {
        studentsList = response;
      } else if (response?.data && Array.isArray(response.data)) {
        studentsList = response.data;
      } else if (
        response?.data?.enrollments &&
        Array.isArray(response.data.enrollments)
      ) {
        studentsList = response.data.enrollments;
      } else if (response?.enrollments && Array.isArray(response.enrollments)) {
        studentsList = response.enrollments;
      } else if (
        response?.data?.students &&
        Array.isArray(response.data.students)
      ) {
        studentsList = response.data.students;
      } else if (response?.students && Array.isArray(response.students)) {
        studentsList = response.students;
      }

      console.log("📊 Extracted students list:", studentsList);

      if (studentsList.length === 0) {
        setAttendanceRecords([]);
        showToast.info("No students enrolled in this course");
        return;
      }

      // Transform to attendance records
      const records = studentsList
        .map((item) => {
          // Handle different possible structures
          const student = item.student || item;

          // Validate student object
          if (!student || !student._id) {
            console.warn("Invalid student data:", item);
            return null;
          }

          // Get student name from various possible fields
          const studentName =
            student.name ||
            student.fullName ||
            student.username ||
            student.email ||
            `Student ${student._id.slice(-4)}`;

          return {
            studentId: student._id,
            studentName: studentName,
            status: "present", // Default status
            notes: "",
          };
        })
        .filter((record) => record !== null);

      console.log("✅ Processed attendance records:", records);

      if (records.length > 0) {
        setAttendanceRecords(records);
        showToast.success(`Loaded ${records.length} students`);
      } else {
        setAttendanceRecords([]);
        showToast.warning("No valid students found");
      }
    } catch (error) {
      console.error("❌ Error fetching students:", error);
      console.error("Error details:", {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });

      setAttendanceRecords([]);
      showToast.error(
        error.response?.data?.message || "Failed to fetch students"
      );
    } finally {
      setLoadingStudents(false);
    }
  };

  const handleCourseSelectForMarking = (courseId) => {
    setSelectedCourseForMarking(courseId);
    if (courseId) {
      fetchStudentsForMarking(courseId);
    } else {
      setAttendanceRecords([]);
    }
  };

  const updateRecordStatus = (studentId, status) => {
    setAttendanceRecords((prev) =>
      prev.map((record) =>
        record.studentId === studentId ? { ...record, status } : record
      )
    );
  };

  const markAllStudents = (status) => {
    setAttendanceRecords((prev) =>
      prev.map((record) => ({ ...record, status }))
    );
  };

  const handleMarkAttendance = async () => {
    try {
      if (!selectedCourseForMarking) {
        showToast.error("Please select a course");
        return;
      }

      if (attendanceRecords.length === 0) {
        showToast.error("No students to mark attendance for");
        return;
      }

      setSubmitting(true);

      // Validate records have valid student IDs
      const validRecords = attendanceRecords.filter(
        (record) => record.studentId && record.studentId.toString().length > 0
      );

      if (validRecords.length === 0) {
        showToast.error("No valid student records found");
        setSubmitting(false);
        return;
      }

      // Prepare payload
      const payload = {
        courseId: selectedCourseForMarking,
        date: markingDate,
        records: validRecords.map((record) => ({
          studentId: record.studentId,
          status: record.status,
          notes: record.notes || "",
        })),
      };

      console.log("📤 Sending attendance payload:", payload);

      const response = await markAttendance(payload);

      console.log("📥 Attendance response:", response);

      if (response && response.success) {
        showToast.success(
          `Attendance marked for ${validRecords.length} students successfully`
        );

        // Close modal and reset
        setShowMarkModal(false);
        setSelectedCourseForMarking("");
        setAttendanceRecords([]);
        setMarkingDate(new Date().toISOString().split("T")[0]);

        // IMPORTANT: Refresh the data with the CURRENT selected date
        // Set the selected date to today's date to see the new records
        setSelectedDate(new Date().toISOString().split("T")[0]);

        // Force a fresh fetch of attendance data
        await fetchData();

        // Also update the stats by refetching
        if (selectedCourse !== "all") {
          try {
            const statsRes = await getAttendanceStats({
              courseId: selectedCourse,
              range: dateRange,
            });
            if (statsRes?.success && statsRes.data) {
              setStats((prevStats) => ({
                ...prevStats,
                ...statsRes.data,
              }));
            }
          } catch (statsError) {
            console.log("Stats not available");
          }
        }
      } else {
        const errorMsg =
          response?.message ||
          response?.data?.message ||
          "Failed to mark attendance";
        showToast.error(errorMsg);
      }
    } catch (error) {
      console.error("❌ Error marking attendance:", error);
      showToast.error(
        error.response?.data?.message ||
          error.message ||
          "Failed to mark attendance"
      );
    } finally {
      setSubmitting(false);
    }
  };
  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const matchesSearch =
        record.student?.name
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        record.student?.email?.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesSearch;
    });
  }, [records, searchTerm]);

  const getStatusBadge = (status) => {
    const statusConfig = {
      present: {
        bg: "bg-green-100 dark:bg-green-900/30",
        text: "text-green-700 dark:text-green-300",
        icon: CheckCircle,
      },
      absent: {
        bg: "bg-red-100 dark:bg-red-900/30",
        text: "text-red-700 dark:text-red-300",
        icon: XCircle,
      },
      late: {
        bg: "bg-yellow-100 dark:bg-yellow-900/30",
        text: "text-yellow-700 dark:text-yellow-300",
        icon: Clock,
      },
      excused: {
        bg: "bg-blue-100 dark:bg-blue-900/30",
        text: "text-blue-700 dark:text-blue-300",
        icon: AlertCircle,
      },
    };

    const config = statusConfig[status?.toLowerCase()] || statusConfig.absent;
    const Icon = config.icon;

    return (
      <span
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${config.bg} ${config.text}`}
      >
        <Icon className="w-3.5 h-3.5" />
        <span className="capitalize">{status}</span>
      </span>
    );
  };

  const chartData = useMemo(() => {
    const statusCounts = {
      present: records.filter((r) => r.status?.toLowerCase() === "present")
        .length,
      absent: records.filter((r) => r.status?.toLowerCase() === "absent")
        .length,
      late: records.filter((r) => r.status?.toLowerCase() === "late").length,
      excused: records.filter((r) => r.status?.toLowerCase() === "excused")
        .length,
    };

    return [
      { name: "Present", value: statusCounts.present, color: "#10B981" },
      { name: "Absent", value: statusCounts.absent, color: "#EF4444" },
      { name: "Late", value: statusCounts.late, color: "#F59E0B" },
      { name: "Excused", value: statusCounts.excused, color: "#3B82F6" },
    ].filter((item) => item.value > 0);
  }, [records]);

  const weeklyData = useMemo(() => {
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    return days.map((day) => {
      const dayRecords = records.filter((r) => {
        const recordDate = new Date(r.date);
        return recordDate.getDay() === days.indexOf(day) + 1;
      });

      return {
        day,
        present: dayRecords.filter((r) => r.status === "present").length,
        absent: dayRecords.filter((r) => r.status === "absent").length,
        late: dayRecords.filter((r) => r.status === "late").length,
      };
    });
  }, [records]);

  const calculateAttendanceRate = () => {
    if (!stats) return 0;
    const total =
      (stats.present || 0) + (stats.absent || 0) + (stats.late || 0);
    if (total === 0) return 0;
    return Math.round(((stats.present || 0) / total) * 100);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 border-4 border-blue-600 rounded-full border-t-transparent animate-spin"></div>
          <p className="text-gray-600 dark:text-gray-400">
            Loading attendance data...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen p-4 bg-gray-50 dark:bg-gray-900">
        <div className="w-full max-w-md p-8 text-center bg-white shadow-xl dark:bg-gray-800 rounded-2xl">
          <AlertCircle className="w-16 h-16 mx-auto mb-4 text-red-500" />
          <h3 className="mb-2 text-xl font-semibold text-gray-800 dark:text-white">
            Error Loading Data
          </h3>
          <p className="mb-6 text-gray-600 dark:text-gray-400">{error}</p>
          <button
            onClick={fetchData}
            className="px-6 py-2 text-white transition-colors bg-blue-600 rounded-lg hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300`}
    >
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700">
        <div className="px-4 mx-auto sm:px-6 lg:px-8 max-w-7xl">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 rounded-lg lg:hidden hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <Menu className="w-5 h-5 text-gray-700 dark:text-gray-300" />
              </button>

              <div className="flex items-center gap-2">
                <div className="flex items-center justify-center w-8 h-8 bg-blue-600 rounded-lg">
                  <GraduationCap className="w-4 h-4 text-white" />
                </div>
                <span className="text-xl font-bold text-gray-800 dark:text-white">
                  Attend<span className="text-blue-600">Flow</span>
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                {darkMode ? (
                  <Sun className="w-5 h-5 text-gray-700 dark:text-gray-300" />
                ) : (
                  <Moon className="w-5 h-5 text-gray-700 dark:text-gray-300" />
                )}
              </button>

              <button className="relative p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
                <Bell className="w-5 h-5 text-gray-700 dark:text-gray-300" />
                <span className="absolute w-2 h-2 bg-red-500 rounded-full top-1 right-1"></span>
              </button>

              <div className="flex items-center gap-3 pl-3 border-l border-gray-200 dark:border-gray-700">
                <div className="hidden text-right sm:block">
                  <p className="text-sm font-medium text-gray-800 dark:text-white">
                    {user?.name || "User"}
                  </p>
                  <p className="text-xs text-gray-500 capitalize dark:text-gray-400">
                    {user?.role || "Student"}
                  </p>
                </div>
                <div className="flex items-center justify-center w-8 h-8 bg-blue-600 rounded-lg">
                  <User className="w-4 h-4 text-white" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="px-4 py-8 mx-auto sm:px-6 lg:px-8 max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="mb-2 text-3xl font-bold text-gray-800 dark:text-white">
                Attendance Management
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Track and manage student attendance across courses
              </p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-1 gap-4 mb-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="p-6 bg-white border-l-4 border-green-500 shadow-sm dark:bg-gray-800 rounded-xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="mb-1 text-sm text-gray-500 dark:text-gray-400">
                    Present
                  </p>
                  <p className="text-2xl font-bold text-green-600">
                    {stats.present || 0}
                  </p>
                </div>
                <UserCheck className="w-8 h-8 text-green-500 opacity-50" />
              </div>
            </div>
            <div className="p-6 bg-white border-l-4 border-red-500 shadow-sm dark:bg-gray-800 rounded-xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="mb-1 text-sm text-gray-500 dark:text-gray-400">
                    Absent
                  </p>
                  <p className="text-2xl font-bold text-red-600">
                    {stats.absent || 0}
                  </p>
                </div>
                <UserX className="w-8 h-8 text-red-500 opacity-50" />
              </div>
            </div>
            <div className="p-6 bg-white border-l-4 border-yellow-500 shadow-sm dark:bg-gray-800 rounded-xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="mb-1 text-sm text-gray-500 dark:text-gray-400">
                    Late
                  </p>
                  <p className="text-2xl font-bold text-yellow-600">
                    {stats.late || 0}
                  </p>
                </div>
                <Clock className="w-8 h-8 text-yellow-500 opacity-50" />
              </div>
            </div>
            <div className="p-6 bg-white border-l-4 border-blue-500 shadow-sm dark:bg-gray-800 rounded-xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="mb-1 text-sm text-gray-500 dark:text-gray-400">
                    Rate
                  </p>
                  <p className="text-2xl font-bold text-blue-600">
                    {calculateAttendanceRate()}%
                  </p>
                </div>
                <TrendingUp className="w-8 h-8 text-blue-500 opacity-50" />
              </div>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="p-6 mb-8 bg-white shadow-sm dark:bg-gray-800 rounded-xl">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="relative">
                <Search className="absolute w-4 h-4 text-gray-400 -translate-y-1/2 left-3 top-1/2" />
                <input
                  type="text"
                  placeholder="Search students..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-64 py-2 pr-4 border-0 rounded-lg pl-9 bg-gray-50 dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 dark:text-white"
                />
              </div>

              <select
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
                className="px-4 py-2 border-0 rounded-lg bg-gray-50 dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 dark:text-white"
              >
                <option value="all">All Courses</option>
                {courses.map((course) => (
                  <option key={course._id} value={course._id}>
                    {course.title}
                  </option>
                ))}
              </select>

              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="px-4 py-2 border-0 rounded-lg bg-gray-50 dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 dark:text-white"
              />

              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="px-4 py-2 border-0 rounded-lg bg-gray-50 dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 dark:text-white"
              >
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                <option value="quarter">This Quarter</option>
              </select>
            </div>

            <div className="flex gap-2">
              {(user?.role === "instructor" || user?.role === "admin") && (
                <button
                  onClick={() => setShowMarkModal(true)}
                  className="flex items-center gap-2 px-4 py-2 text-white transition-colors bg-green-600 rounded-lg hover:bg-green-700"
                >
                  <CheckSquare className="w-4 h-4" />
                  <span>Mark Attendance</span>
                </button>
              )}
              <button className="flex items-center gap-2 px-4 py-2 text-gray-700 transition-colors bg-gray-100 rounded-lg dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600">
                <DownloadCloud className="w-4 h-4" />
                <span>Export</span>
              </button>
              <button
                onClick={fetchData}
                className="p-2 text-gray-700 transition-colors bg-gray-100 rounded-lg dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Attendance Table */}
        <div className="overflow-hidden bg-white shadow-sm dark:bg-gray-800 rounded-xl">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase dark:text-gray-400">
                    Student
                  </th>
                  <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase dark:text-gray-400">
                    Course
                  </th>
                  <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase dark:text-gray-400">
                    Date
                  </th>
                  <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase dark:text-gray-400">
                    Status
                  </th>
                  <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase dark:text-gray-400">
                    Time
                  </th>
                  {user?.role !== "student" && (
                    <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase dark:text-gray-400">
                      Actions
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {filteredRecords.length === 0 ? (
                  <tr>
                    <td
                      colSpan={user?.role !== "student" ? 6 : 5}
                      className="px-6 py-12 text-center"
                    >
                      <Calendar className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p className="text-gray-500 dark:text-gray-400">
                        No attendance records found
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredRecords.map((record) => (
                    <tr
                      key={record._id}
                      className="transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/50"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={
                              record.student?.avatar ||
                              `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                record.student?.name || "Student"
                              )}`
                            }
                            alt={record.student?.name}
                            className="object-cover w-8 h-8 rounded-full"
                          />
                          <div>
                            <p className="font-medium text-gray-800 dark:text-white">
                              {record.student?.name || "Unknown Student"}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {record.student?.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-1 text-sm text-gray-700 bg-gray-100 rounded dark:bg-gray-700 dark:text-gray-300">
                          {record.course?.title || "N/A"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                        {formatDate(record.date)}
                      </td>
                      <td className="px-6 py-4">
                        {editingId === record._id ? (
                          <div className="flex gap-2">
                            {["present", "absent", "late", "excused"].map(
                              (status) => (
                                <button
                                  key={status}
                                  onClick={() =>
                                    handleStatusUpdate(record._id, status)
                                  }
                                  onMouseEnter={() => setTempStatus(status)}
                                  onMouseLeave={() => setTempStatus(null)}
                                  className={`p-1.5 rounded-lg transition-all ${
                                    tempStatus === status ||
                                    record.status === status
                                      ? status === "present"
                                        ? "bg-green-100 text-green-700"
                                        : status === "absent"
                                        ? "bg-red-100 text-red-700"
                                        : status === "late"
                                        ? "bg-yellow-100 text-yellow-700"
                                        : "bg-blue-100 text-blue-700"
                                      : "bg-gray-100 dark:bg-gray-700 text-gray-400"
                                  }`}
                                >
                                  {status === "present" && (
                                    <CheckCircle className="w-4 h-4" />
                                  )}
                                  {status === "absent" && (
                                    <XCircle className="w-4 h-4" />
                                  )}
                                  {status === "late" && (
                                    <Clock className="w-4 h-4" />
                                  )}
                                  {status === "excused" && (
                                    <AlertCircle className="w-4 h-4" />
                                  )}
                                </button>
                              )
                            )}
                          </div>
                        ) : (
                          getStatusBadge(record.status)
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                        {record.checkInTime
                          ? formatDate(record.checkInTime, {
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "N/A"}
                      </td>
                      {user?.role !== "student" && (
                        <td className="px-6 py-4">
                          {editingId === record._id ? (
                            <button
                              onClick={() => setEditingId(null)}
                              className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200"
                            >
                              Cancel
                            </button>
                          ) : (
                            <button
                              onClick={() => setEditingId(record._id)}
                              className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400"
                            >
                              Edit
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Mark Attendance Modal */}
      {showMarkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="w-full max-w-2xl bg-white shadow-2xl dark:bg-gray-800 rounded-xl">
            <div className="flex items-center justify-between p-4 bg-blue-600 rounded-t-xl">
              <h2 className="flex items-center gap-2 text-xl font-bold text-white">
                <CheckSquare className="w-5 h-5" />
                Mark Attendance
              </h2>
              <button
                onClick={() => setShowMarkModal(false)}
                className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/20"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                    Select Course
                  </label>
                  <select
                    value={selectedCourseForMarking}
                    onChange={(e) =>
                      handleCourseSelectForMarking(e.target.value)
                    }
                    className="w-full px-4 py-2 border-0 rounded-lg bg-gray-50 dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 dark:text-white"
                    disabled={submitting}
                  >
                    <option value="">Choose a course</option>
                    {courses.map((course) => (
                      <option key={course._id} value={course._id}>
                        {course.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                    Date
                  </label>
                  <input
                    type="date"
                    value={markingDate}
                    onChange={(e) => setMarkingDate(e.target.value)}
                    className="w-full px-4 py-2 border-0 rounded-lg bg-gray-50 dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 dark:text-white"
                    disabled={submitting}
                  />
                </div>
              </div>

              {attendanceRecords.length > 0 && (
                <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Quick actions:
                  </span>
                  <button
                    onClick={() => markAllStudents("present")}
                    className="px-3 py-1 text-sm text-green-700 bg-green-100 rounded-full hover:bg-green-200 dark:bg-green-900/30 dark:text-green-300"
                    disabled={submitting}
                  >
                    All Present
                  </button>
                  <button
                    onClick={() => markAllStudents("absent")}
                    className="px-3 py-1 text-sm text-red-700 bg-red-100 rounded-full hover:bg-red-200 dark:bg-red-900/30 dark:text-red-300"
                    disabled={submitting}
                  >
                    All Absent
                  </button>
                </div>
              )}

              {loadingStudents ? (
                <div className="flex justify-center py-8">
                  <div className="w-8 h-8 border-4 border-blue-600 rounded-full border-t-transparent animate-spin"></div>
                </div>
              ) : attendanceRecords.length > 0 ? (
                <div className="overflow-y-auto border border-gray-200 rounded-lg dark:border-gray-700 max-h-96">
                  {attendanceRecords.map((record) => (
                    <div
                      key={record.studentId}
                      className="flex items-center justify-between p-3 border-b border-gray-200 dark:border-gray-700 last:border-0"
                    >
                      <span className="font-medium text-gray-800 dark:text-white">
                        {record.studentName}
                      </span>
                      <div className="flex gap-2">
                        {["present", "absent", "late"].map((status) => (
                          <button
                            key={status}
                            onClick={() =>
                              updateRecordStatus(record.studentId, status)
                            }
                            className={`p-2 rounded-lg ${
                              record.status === status
                                ? status === "present"
                                  ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300"
                                  : status === "absent"
                                  ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300"
                                  : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300"
                                : "bg-gray-100 text-gray-400 dark:bg-gray-700"
                            }`}
                            disabled={submitting}
                          >
                            {status === "present" && (
                              <CheckCircle className="w-4 h-4" />
                            )}
                            {status === "absent" && (
                              <XCircle className="w-4 h-4" />
                            )}
                            {status === "late" && <Clock className="w-4 h-4" />}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : selectedCourseForMarking ? (
                <p className="py-8 text-center text-gray-500">
                  No students found
                </p>
              ) : null}

              {/* Test button for debugging - ADD THIS ABOVE the existing buttons */}
              {process.env.NODE_ENV === "development" && (
                <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
                  <button
                    onClick={async () => {
                      if (!selectedCourseForMarking) {
                        showToast.error("Please select a course first");
                        return;
                      }

                      if (attendanceRecords.length === 0) {
                        showToast.error("No students loaded");
                        return;
                      }

                      // Create a test payload with first student
                      const testPayload = {
                        courseId: selectedCourseForMarking,
                        date: markingDate,
                        records: [
                          {
                            studentId: attendanceRecords[0].studentId,
                            status: "present",
                            notes: "test record",
                          },
                        ],
                      };

                      console.log(
                        "🧪 TEST PAYLOAD:",
                        JSON.stringify(testPayload, null, 2)
                      );
                      console.log(
                        "🧪 Auth Token:",
                        localStorage.getItem("token")
                      ); // Check if token exists

                      try {
                        const response = await markAttendance(testPayload);
                        console.log("🧪 TEST RESPONSE:", response);

                        if (response && response.success) {
                          showToast.success(
                            "Test successful! Check console for details"
                          );
                        } else {
                          showToast.error("Test failed - check console");
                        }
                      } catch (error) {
                        console.error("🧪 TEST ERROR:", error);

                        // Log detailed error info
                        if (error.response) {
                          console.error("Error status:", error.response.status);
                          console.error("Error data:", error.response.data);
                          console.error(
                            "Error headers:",
                            error.response.headers
                          );

                          // Show specific error message
                          const errorMsg =
                            error.response.data?.message ||
                            error.response.data?.error ||
                            `Server error: ${error.response.status}`;
                          showToast.error(errorMsg);
                        } else if (error.request) {
                          console.error("No response received:", error.request);
                          showToast.error("No response from server");
                        } else {
                          console.error("Error message:", error.message);
                          showToast.error(error.message);
                        }
                      }
                    }}
                    className="px-4 py-2 text-sm font-medium text-white transition-colors bg-yellow-500 rounded-lg hover:bg-yellow-600"
                  >
                    🧪 Test API (1 student)
                  </button>
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    Debug mode - click to test
                  </span>
                </div>
              )}

              {/* Original buttons - KEEP THESE EXACTLY AS THEY WERE */}
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                <button
                  onClick={() => setShowMarkModal(false)}
                  className="px-4 py-2 text-gray-700 rounded-lg dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  onClick={handleMarkAttendance}
                  disabled={
                    submitting ||
                    !selectedCourseForMarking ||
                    attendanceRecords.length === 0
                  }
                  className="px-4 py-2 text-white bg-green-600 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? (
                    <span className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white rounded-full border-t-transparent animate-spin"></div>
                      Saving...
                    </span>
                  ) : (
                    "Save Attendance"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
