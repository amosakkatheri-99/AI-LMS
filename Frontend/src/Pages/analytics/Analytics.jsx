import { useEffect, useState, useMemo } from "react";
import { useAuth } from "../../hooks/useAuth";
import {
  getAnalytics,
  getCourseAnalytics,
  getStudentPerformance,
} from "../../api/analyticsApi";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ComposedChart,
  Scatter,
} from "recharts";
import {
  TrendingUp,
  Users,
  BookOpen,
  Award,
  Clock,
  Calendar,
  Download,
  Filter,
  RefreshCw,
  ChevronDown,
  Eye,
  EyeOff,
  Sparkles,
  BarChart3,
  PieChart as PieChartIcon,
  LineChart as LineChartIcon,
  Activity,
  Target,
  Brain,
  DownloadCloud,
  Share2,
  MoreVertical,
} from "lucide-react";
import {
  formatDate,
  formatNumber,
  calculateProgress,
} from "../../utils/helper";
import { showToast } from "../../utils/toast";

export default function Analytics() {
  // Remove 'user' if not needed, or keep it commented if you'll use it later
  // const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState("month");
  // Remove unused state or keep commented
  // const [selectedMetric, setSelectedMetric] = useState("all");
  const [showComparison, setShowComparison] = useState(false);
  const [analytics, setAnalytics] = useState(null);
  // Remove unused states or keep if you'll use them later
  // const [courseAnalytics, setCourseAnalytics] = useState([]);
  // const [studentPerformance, setStudentPerformance] = useState([]);

  // Mock data for demonstration
  const enrollmentTrend = [
    { month: "Jan", students: 450, completion: 380, revenue: 12500 },
    { month: "Feb", students: 520, completion: 420, revenue: 14800 },
    { month: "Mar", students: 580, completion: 490, revenue: 16200 },
    { month: "Apr", students: 620, completion: 530, revenue: 18500 },
    { month: "May", students: 700, completion: 610, revenue: 21000 },
    { month: "Jun", students: 780, completion: 680, revenue: 23400 },
    { month: "Jul", students: 820, completion: 720, revenue: 25600 },
    { month: "Aug", students: 890, completion: 780, revenue: 27800 },
    { month: "Sep", students: 950, completion: 830, revenue: 29500 },
  ];

  const coursePerformance = [
    {
      name: "Web Development",
      students: 450,
      completion: 85,
      rating: 4.8,
      engagement: 92,
      satisfaction: 88,
    },
    {
      name: "Data Science",
      students: 380,
      completion: 78,
      rating: 4.6,
      engagement: 85,
      satisfaction: 82,
    },
    {
      name: "UI/UX Design",
      students: 290,
      completion: 92,
      rating: 4.9,
      engagement: 95,
      satisfaction: 94,
    },
    {
      name: "Digital Marketing",
      students: 320,
      completion: 70,
      rating: 4.5,
      engagement: 78,
      satisfaction: 80,
    },
    {
      name: "Mobile Development",
      students: 260,
      completion: 82,
      rating: 4.7,
      engagement: 88,
      satisfaction: 86,
    },
  ];

  const categoryData = [
    { name: "Technology", value: 45, color: "#3B82F6" },
    { name: "Design", value: 25, color: "#10B981" },
    { name: "Business", value: 20, color: "#F59E0B" },
    { name: "Marketing", value: 10, color: "#EF4444" },
  ];

  const engagementMetrics = [
    { subject: "Course Completion", A: 85, B: 78, fullMark: 100 },
    { subject: "Assignment Submission", A: 92, B: 82, fullMark: 100 },
    { subject: "Attendance Rate", A: 88, B: 85, fullMark: 100 },
    { subject: "Discussion Participation", A: 76, B: 68, fullMark: 100 },
    { subject: "Quiz Scores", A: 82, B: 75, fullMark: 100 },
    { subject: "Peer Reviews", A: 70, B: 65, fullMark: 100 },
  ];

  const weeklyActivity = [
    { day: "Mon", hours: 4.5, students: 120, assignments: 45 },
    { day: "Tue", hours: 5.2, students: 145, assignments: 52 },
    { day: "Wed", hours: 6.1, students: 168, assignments: 58 },
    { day: "Thu", hours: 5.8, students: 152, assignments: 49 },
    { day: "Fri", hours: 4.2, students: 110, assignments: 38 },
    { day: "Sat", hours: 3.5, students: 85, assignments: 25 },
    { day: "Sun", hours: 2.8, students: 62, assignments: 18 },
  ];

  const COLORS = [
    "#3B82F6",
    "#10B981",
    "#F59E0B",
    "#EF4444",
    "#8B5CF6",
    "#EC4899",
  ];

  useEffect(() => {
    fetchAnalytics();
  }, [timeRange]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);

      // Use actual API calls
      const response = await getAnalytics({ timeRange });
      setAnalytics(response.data);

      // Uncomment these when you need them
      // const courseRes = await getCourseAnalytics({ timeRange });
      // setCourseAnalytics(courseRes.data);

      // const performanceRes = await getStudentPerformance({ timeRange });
      // setStudentPerformance(performanceRes.data);
    } catch (error) {
      console.error("Error fetching analytics:", error);
      showToast.error("Failed to load analytics data");
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({
    title,
    value,
    change,
    icon: Icon,
    color,
    trend = "up",
  }) => (
    <div className="p-6 transition-all duration-300 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 rounded-xl dark:border-gray-700 hover:shadow-lg">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-lg ${color} shadow-lg`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        <div
          className={`flex items-center space-x-1 text-sm ${
            trend === "up" ? "text-green-600" : "text-red-600"
          }`}
        >
          <span>
            {change > 0 ? "+" : ""}
            {change}%
          </span>
          {trend === "up" ? (
            <TrendingUp className="w-4 h-4" />
          ) : (
            <TrendingUp className="w-4 h-4 transform rotate-180" />
          )}
        </div>
      </div>
      <p className="mb-1 text-sm text-gray-600 dark:text-gray-400">{title}</p>
      <p className="text-2xl font-bold text-gray-800 dark:text-white">
        {/* Using formatNumber here! */}
        {typeof value === "number" ? formatNumber(value) : value}
      </p>
    </div>
  );

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="p-4 bg-white border border-gray-200 rounded-lg shadow-lg dark:bg-gray-800 dark:border-gray-700">
          <p className="mb-2 text-sm font-medium text-gray-800 dark:text-white">
            {label}
          </p>
          {payload.map((entry, index) => (
            <div key={index} className="flex items-center space-x-2 text-sm">
              <div
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-gray-600 dark:text-gray-400">
                {entry.name}:
              </span>
              <span className="font-medium text-gray-800 dark:text-white">
                {/* Format numbers in tooltip if they are numeric */}
                {typeof entry.value === "number"
                  ? formatNumber(entry.value)
                  : entry.value}
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-blue-600 rounded-full border-t-transparent animate-spin"></div>
            <Sparkles className="absolute w-8 h-8 text-blue-600 transform -translate-x-1/2 -translate-y-1/2 top-1/2 left-1/2 animate-pulse" />
          </div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">
            Loading analytics dashboard...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen transition-colors duration-300 bg-gray-50 dark:bg-gray-900">
      <div className="px-4 py-8 mx-auto max-w-7xl sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col mb-8 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="mb-2 text-3xl font-bold text-gray-800 dark:text-white">
              Analytics Dashboard
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Comprehensive insights into your learning platform performance
            </p>
            {/* Using formatDate here! */}
            <p className="mt-1 text-sm text-gray-500">
              Last updated: {formatDate(new Date())}
            </p>
          </div>
          <div className="flex items-center mt-4 space-x-3 md:mt-0">
            {/* Time Range Selector */}
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="px-4 py-2 bg-white border border-gray-200 rounded-lg dark:bg-gray-800 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
            >
              <option value="week">Last 7 days</option>
              <option value="month">Last 30 days</option>
              <option value="quarter">Last 90 days</option>
              <option value="year">This Year</option>
              <option value="all">All Time</option>
            </select>

            {/* Comparison Toggle */}
            <button
              onClick={() => setShowComparison(!showComparison)}
              className={`p-2 rounded-lg transition-colors ${
                showComparison
                  ? "bg-blue-600 text-white"
                  : "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300"
              }`}
            >
              <Eye className="w-5 h-5" />
            </button>

            {/* Refresh Button */}
            <button
              onClick={fetchAnalytics}
              className="p-2 transition-colors bg-white border border-gray-200 rounded-lg dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              <RefreshCw className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            </button>

            {/* Export Button */}
            <button
              onClick={() =>
                showToast.success("Analytics exported successfully")
              }
              className="flex items-center px-4 py-2 space-x-2 transition-colors bg-white border border-gray-200 rounded-lg dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              <DownloadCloud className="w-4 h-4" />
              <span className="text-sm">Export</span>
            </button>
          </div>
        </div>

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-1 gap-6 mb-8 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Students"
            value={analytics?.totalStudents || 0}
            change={12}
            icon={Users}
            color="bg-blue-600"
          />
          <StatCard
            title="Active Courses"
            value={analytics?.totalCourses || 0}
            change={8}
            icon={BookOpen}
            color="bg-green-600"
          />
          <StatCard
            title="Completion Rate"
            value={`${analytics?.completionRate || 0}%`}
            change={5}
            icon={Award}
            color="bg-purple-600"
          />
          <StatCard
            title="Engagement Score"
            value={`${analytics?.engagementScore || 0}%`}
            change={3}
            icon={Activity}
            color="bg-orange-600"
          />
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 gap-6 mb-8 lg:grid-cols-2">
          {/* Enrollment Trends */}
          <div className="p-6 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 rounded-xl dark:border-gray-700">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
                  Enrollment Trends
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Monthly student enrollment and completion
                </p>
              </div>
              <BarChart3 className="w-5 h-5 text-gray-400" />
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <ComposedChart data={enrollmentTrend}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#374151"
                  opacity={0.1}
                />
                <XAxis dataKey="month" stroke="#9CA3AF" />
                <YAxis yAxisId="left" stroke="#9CA3AF" />
                <YAxis yAxisId="right" orientation="right" stroke="#9CA3AF" />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Bar
                  yAxisId="left"
                  dataKey="students"
                  fill="#3B82F6"
                  name="Enrolled Students"
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="completion"
                  stroke="#10B981"
                  name="Completed"
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          {/* Revenue Trend */}
          <div className="p-6 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 rounded-xl dark:border-gray-700">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
                  Revenue Analytics
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Monthly revenue trend
                </p>
              </div>
              <TrendingUp className="w-5 h-5 text-gray-400" />
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={enrollmentTrend}>
                <defs>
                  <linearGradient
                    id="revenueGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#374151"
                  opacity={0.1}
                />
                <XAxis dataKey="month" stroke="#9CA3AF" />
                <YAxis stroke="#9CA3AF" />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#3B82F6"
                  fill="url(#revenueGradient)"
                  name="Revenue ($)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Charts Row 2 */}
        <div className="grid grid-cols-1 gap-6 mb-8 lg:grid-cols-3">
          {/* Category Distribution */}
          <div className="p-6 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 rounded-xl dark:border-gray-700">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
                  Categories
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Course distribution
                </p>
              </div>
              <PieChartIcon className="w-5 h-5 text-gray-400" />
            </div>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) =>
                    `${name} ${(percent * 100).toFixed(0)}%`
                  }
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Engagement Radar */}
          <div className="p-6 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 rounded-xl dark:border-gray-700 lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
                  Engagement Metrics
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Student engagement across key areas
                </p>
              </div>
              <Brain className="w-5 h-5 text-gray-400" />
            </div>
            <ResponsiveContainer width="100%" height={250}>
              <RadarChart outerRadius={90} data={engagementMetrics}>
                <PolarGrid stroke="#374151" opacity={0.2} />
                <PolarAngleAxis dataKey="subject" stroke="#9CA3AF" />
                <PolarRadiusAxis stroke="#9CA3AF" />
                <Radar
                  name="Current Period"
                  dataKey="A"
                  stroke="#3B82F6"
                  fill="#3B82F6"
                  fillOpacity={0.5}
                />
                {showComparison && (
                  <Radar
                    name="Previous Period"
                    dataKey="B"
                    stroke="#10B981"
                    fill="#10B981"
                    fillOpacity={0.3}
                  />
                )}
                <Legend />
                <Tooltip content={<CustomTooltip />} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weekly Activity */}
        <div className="p-6 mb-8 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 rounded-xl dark:border-gray-700">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
                Weekly Activity
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Student engagement throughout the week
              </p>
            </div>
            <Activity className="w-5 h-5 text-gray-400" />
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={weeklyActivity}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#374151"
                opacity={0.1}
              />
              <XAxis dataKey="day" stroke="#9CA3AF" />
              <YAxis yAxisId="left" stroke="#9CA3AF" />
              <YAxis yAxisId="right" orientation="right" stroke="#9CA3AF" />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar
                yAxisId="left"
                dataKey="hours"
                fill="#3B82F6"
                name="Learning Hours"
              />
              <Bar
                yAxisId="left"
                dataKey="students"
                fill="#10B981"
                name="Active Students"
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="assignments"
                stroke="#F59E0B"
                name="Assignments"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Course Performance Table */}
        <div className="mb-8 overflow-hidden bg-white border border-gray-200 shadow-sm dark:bg-gray-800 rounded-xl dark:border-gray-700">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
                  Course Performance
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Detailed metrics for each course
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <button className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                  <Filter className="w-4 h-4" />
                </button>
                <button className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                  <Download className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-700/50">
                <tr>
                  <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase dark:text-gray-400">
                    Course
                  </th>
                  <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase dark:text-gray-400">
                    Students
                  </th>
                  <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase dark:text-gray-400">
                    Completion
                  </th>
                  <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase dark:text-gray-400">
                    Rating
                  </th>
                  <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase dark:text-gray-400">
                    Engagement
                  </th>
                  <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase dark:text-gray-400">
                    Satisfaction
                  </th>
                  <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase dark:text-gray-400">
                    Trend
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {coursePerformance.map((course, index) => (
                  <tr
                    key={index}
                    className="transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/50"
                  >
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-gray-800 dark:text-white">
                        {course.name}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-gray-600 dark:text-gray-300">
                        {formatNumber(course.students)}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-600 dark:text-gray-300">
                          {course.completion}%
                        </span>
                        <div className="w-16 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-blue-600 rounded-full"
                            style={{ width: `${course.completion}%` }}
                          />
                        </div>
                      </div>
                      {/* Using calculateProgress here! */}
                      <span className="text-xs text-gray-500">
                        Progress: {calculateProgress(course.students, 500)}%
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-1">
                        <span className="text-sm text-gray-600 dark:text-gray-300">
                          {course.rating}
                        </span>
                        <span className="text-yellow-400">★</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`text-sm font-medium ${
                          course.engagement >= 90
                            ? "text-green-600"
                            : course.engagement >= 80
                            ? "text-blue-600"
                            : course.engagement >= 70
                            ? "text-yellow-600"
                            : "text-red-600"
                        }`}
                      >
                        {course.engagement}%
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`text-sm font-medium ${
                          course.satisfaction >= 90
                            ? "text-green-600"
                            : course.satisfaction >= 80
                            ? "text-blue-600"
                            : course.satisfaction >= 70
                            ? "text-yellow-600"
                            : "text-red-600"
                        }`}
                      >
                        {course.satisfaction}%
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <TrendingUp className="w-4 h-4 text-green-600" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* AI Insights Section */}
        <div className="p-8 shadow-lg bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl">
          <div className="flex items-start space-x-4">
            <div className="p-3 rounded-lg bg-white/10">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="mb-2 text-xl font-semibold text-white">
                AI-Powered Insights
              </h3>
              <p className="mb-4 text-blue-100">
                Based on your analytics data, here are some recommendations to
                improve platform performance:
              </p>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="p-4 rounded-lg bg-white/10 backdrop-blur-sm">
                  <Target className="w-5 h-5 mb-2 text-white" />
                  <h4 className="mb-1 font-medium text-white">
                    Engagement Opportunity
                  </h4>
                  <p className="text-sm text-blue-100">
                    Weekend engagement drops 40%. Consider scheduling
                    interactive sessions on Saturdays.
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-white/10 backdrop-blur-sm">
                  <TrendingUp className="w-5 h-5 mb-2 text-white" />
                  <h4 className="mb-1 font-medium text-white">Growth Trend</h4>
                  <p className="text-sm text-blue-100">
                    Data Science courses growing 25% month-over-month. Consider
                    expanding this category.
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-white/10 backdrop-blur-sm">
                  <Award className="w-5 h-5 mb-2 text-white" />
                  <h4 className="mb-1 font-medium text-white">
                    Completion Rate
                  </h4>
                  <p className="text-sm text-blue-100">
                    Students who participate in discussions are 3x more likely
                    to complete courses.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
