import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";
import {
  BookOpen,
  Users,
  TrendingUp,
  Clock,
  Search,
  Filter,
  Download,
  MoreVertical,
  UserPlus,
  MessageCircle,
  Settings,
  Sparkles,
  BarChart3,
  PieChart as PieChartIcon,
  LineChart as LineChartIcon,
  Grid,
  RefreshCw,
  ChevronDown,
  LogOut,
  User,
  Home,
  Calendar,
  Award,
  Mail,
  HelpCircle,
  Layout,
  Activity,
  Loader,
  Video,
  CheckSquare,
  Bot,
  Clock as ClockIcon,
  X,
  Save,
  Globe,
  Bell,
  Shield,
  CreditCard,
  Palette,
  Smartphone,
  Lock,
  Trash2,
  Edit2,
  Send,
  Paperclip,
  Image,
  Smile,
  Phone,
  Video as VideoIcon,
  Search as SearchIcon,
  Filter as FilterIcon,
  Star,
  StarOff,
  CheckCircle,
  AlertCircle as AlertCircleIcon,
  ArrowLeft,
  Folder,
  FileText,
  Download as DownloadIcon,
  ExternalLink,
} from "lucide-react";

// ============================================
// API SERVICE
// ============================================
const API_BASE_URL = "http://localhost:5000/api/v1";

const apiService = {
  getDashboardStats: async () => {
    const response = await fetch(`${API_BASE_URL}/dashboard/stats`, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    });
    if (!response.ok) throw new Error("Failed to fetch dashboard stats");
    return response.json();
  },
  getEnrollmentTrends: async (timeRange = "month") => {
    const response = await fetch(
      `${API_BASE_URL}/dashboard/enrollment-trends?range=${timeRange}`,
      { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
    );
    if (!response.ok) throw new Error("Failed to fetch enrollment trends");
    return response.json();
  },
  getCoursePerformance: async (filter = "all") => {
    const response = await fetch(
      `${API_BASE_URL}/dashboard/courses/performance?filter=${filter}`,
      { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
    );
    if (!response.ok) throw new Error("Failed to fetch course performance");
    return response.json();
  },
  getCourseCategories: async () => {
    const response = await fetch(
      `${API_BASE_URL}/dashboard/courses/categories`,
      {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      }
    );
    if (!response.ok) throw new Error("Failed to fetch course categories");
    return response.json();
  },
  getWeeklyActivity: async () => {
    const response = await fetch(`${API_BASE_URL}/dashboard/weekly-activity`, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    });
    if (!response.ok) throw new Error("Failed to fetch weekly activity");
    return response.json();
  },
  getRecentActivities: async () => {
    const response = await fetch(
      `${API_BASE_URL}/dashboard/activities/recent?limit=5`,
      {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      }
    );
    if (!response.ok) throw new Error("Failed to fetch recent activities");
    return response.json();
  },
};

// ============================================
// AUTH HOOKS
// ============================================
const useAuth = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        if (response.ok) {
          const userData = await response.json();
          setUser(userData);
        } else {
          setUser({
            name: "John Smith",
            role: "Instructor",
            email: "john@example.com",
            avatar: null,
          });
        }
      } catch (error) {
        console.error("Failed to fetch user:", error);
        setUser({
          name: "John Smith",
          role: "Instructor",
          email: "john@example.com",
          avatar: null,
        });
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, []);

  const logout = async () => {
    try {
      await fetch(`${API_BASE_URL}/auth/logout`, {
        method: "POST",
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      localStorage.removeItem("token");
      window.location.href = "/login";
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return { user, loading, logout };
};

// ============================================
// HELP PAGE COMPONENT
// ============================================
const HelpPage = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [expandedFaq, setExpandedFaq] = useState(null);
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketMessage, setTicketMessage] = useState("");
  const [showTicketForm, setShowTicketForm] = useState(false);

  const helpCategories = [
    { id: "all", name: "All Topics", icon: HelpCircle, color: "blue" },
    {
      id: "getting-started",
      name: "Getting Started",
      icon: Home,
      color: "green",
    },
    {
      id: "courses",
      name: "Courses & Learning",
      icon: BookOpen,
      color: "purple",
    },
    { id: "assignments", name: "Assignments", icon: FileText, color: "orange" },
    { id: "account", name: "Account & Settings", icon: User, color: "indigo" },
    { id: "technical", name: "Technical Issues", icon: Activity, color: "red" },
  ];

  const faqs = [
    {
      id: 1,
      category: "getting-started",
      question: "How do I get started with the LMS?",
      answer:
        "To get started, log in with your credentials, explore the dashboard, and check the 'Courses' section to enroll in available courses. You can also watch the tutorial videos in the 'Getting Started' guide.",
    },
    {
      id: 2,
      category: "getting-started",
      question: "How do I reset my password?",
      answer:
        "Click on 'Forgot Password' on the login page, enter your email address, and follow the instructions sent to your email to reset your password.",
    },
    {
      id: 3,
      category: "courses",
      question: "How do I enroll in a course?",
      answer:
        "Navigate to the 'Courses' section, browse available courses, click on the course you're interested in, and click the 'Enroll' button.",
    },
    {
      id: 4,
      category: "courses",
      question: "Can I track my course progress?",
      answer:
        "Yes! Your progress is automatically tracked. You can see your completion percentage on the course card and detailed progress in the course dashboard.",
    },
    {
      id: 5,
      category: "assignments",
      question: "How do I submit an assignment?",
      answer:
        "Go to the 'Assignments' section, select the assignment you want to submit, upload your file, and click 'Submit Assignment'. You'll receive a confirmation email.",
    },
    {
      id: 6,
      category: "assignments",
      question: "How do I get feedback on my assignments?",
      answer:
        "Once your assignment is graded, you'll receive a notification. You can view feedback in the 'Assignments' section under 'Graded Assignments'.",
    },
    {
      id: 7,
      category: "account",
      question: "How do I update my profile information?",
      answer:
        "Click on your profile picture in the top right corner, select 'Settings', and you can edit your personal information, change your password, and manage notification preferences.",
    },
    {
      id: 8,
      category: "technical",
      question: "What browsers are supported?",
      answer:
        "We support the latest versions of Chrome, Firefox, Safari, and Edge. For the best experience, we recommend using Chrome.",
    },
    {
      id: 9,
      category: "technical",
      question: "What should I do if I encounter a technical issue?",
      answer:
        "First, try refreshing the page. If the issue persists, clear your browser cache or try a different browser. You can also submit a support ticket below.",
    },
  ];

  const filteredFaqs = faqs.filter((faq) => {
    const matchesCategory =
      activeCategory === "all" || faq.category === activeCategory;
    const matchesSearch =
      searchQuery === "" ||
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleSubmitTicket = (e) => {
    e.preventDefault();
    console.log("Support ticket submitted:", {
      subject: ticketSubject,
      message: ticketMessage,
    });
    showToast(
      "Support ticket submitted successfully! We'll get back to you soon.",
      "success"
    );
    setTicketSubject("");
    setTicketMessage("");
    setShowTicketForm(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 dark:bg-gray-800 dark:border-gray-700">
        <div className="px-6 py-4">
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white"
          >
            <ArrowLeft size={18} />
            <span>Back to Dashboard</span>
          </button>
        </div>
      </div>

      <div className="max-w-6xl px-6 py-8 mx-auto">
        {/* Hero Section */}
        <div className="mb-8 text-center">
          <div className="inline-flex p-3 mb-4 bg-blue-100 rounded-full dark:bg-blue-900/30">
            <HelpCircle className="w-8 h-8 text-blue-600 dark:text-blue-400" />
          </div>
          <h1 className="mb-2 text-3xl font-bold text-gray-800 dark:text-white">
            How can we help you?
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Find answers, get support, and learn how to make the most of your
            learning experience
          </p>
        </div>

        {/* Search Bar */}
        <div className="max-w-2xl mx-auto mb-8">
          <div className="relative">
            <SearchIcon
              className="absolute text-gray-400 transform -translate-y-1/2 left-4 top-1/2"
              size={20}
            />
            <input
              type="text"
              placeholder="Search for help articles, guides, and FAQs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full py-3 pl-12 pr-4 bg-white border border-gray-200 rounded-xl dark:bg-gray-800 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
            />
          </div>
        </div>

        {/* Categories */}
        <div className="flex flex-wrap justify-center gap-3 mb-8">
          {helpCategories.map((category) => (
            <button
              key={category.id}
              onClick={() => setActiveCategory(category.id)}
              className={`flex items-center px-4 py-2 space-x-2 rounded-lg transition-colors ${
                activeCategory === category.id
                  ? `bg-${category.color}-600 text-white`
                  : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400"
              }`}
            >
              <category.icon size={18} />
              <span>{category.name}</span>
            </button>
          ))}
        </div>

        {/* FAQ Section */}
        <div className="mb-8">
          <h2 className="mb-4 text-xl font-semibold text-gray-800 dark:text-white">
            Frequently Asked Questions
          </h2>
          <div className="space-y-3">
            {filteredFaqs.map((faq) => (
              <div
                key={faq.id}
                className="overflow-hidden bg-white border border-gray-200 rounded-xl dark:bg-gray-800 dark:border-gray-700"
              >
                <button
                  onClick={() =>
                    setExpandedFaq(expandedFaq === faq.id ? null : faq.id)
                  }
                  className="flex items-center justify-between w-full px-6 py-4 text-left hover:bg-gray-50 dark:hover:bg-gray-700/50"
                >
                  <span className="font-medium text-gray-800 dark:text-white">
                    {faq.question}
                  </span>
                  <ChevronDown
                    size={18}
                    className={`text-gray-500 transition-transform ${
                      expandedFaq === faq.id ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {expandedFaq === faq.id && (
                  <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700">
                    <p className="text-gray-600 dark:text-gray-400">
                      {faq.answer}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Support Ticket Section */}
        <div className="p-6 mb-8 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl">
          <div className="mb-4 text-center">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white">
              Still need help?
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Our support team is here to assist you
            </p>
          </div>
          {!showTicketForm ? (
            <div className="text-center">
              <button
                onClick={() => setShowTicketForm(true)}
                className="px-6 py-2 text-white transition-colors bg-blue-600 rounded-lg hover:bg-blue-700"
              >
                Submit a Support Ticket
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmitTicket} className="max-w-xl mx-auto">
              <div className="mb-4">
                <input
                  type="text"
                  placeholder="Subject"
                  value={ticketSubject}
                  onChange={(e) => setTicketSubject(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg dark:bg-gray-800 dark:border-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div className="mb-4">
                <textarea
                  rows={4}
                  placeholder="Describe your issue..."
                  value={ticketMessage}
                  onChange={(e) => setTicketMessage(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg dark:bg-gray-800 dark:border-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                ></textarea>
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowTicketForm(false)}
                  className="px-4 py-2 text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 dark:text-gray-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700"
                >
                  Submit Ticket
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Resources Section */}
        <div>
          <h2 className="mb-4 text-xl font-semibold text-gray-800 dark:text-white">
            Helpful Resources
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <a
              href="#"
              className="block p-4 transition-shadow bg-white border border-gray-200 rounded-xl dark:bg-gray-800 dark:border-gray-700 hover:shadow-lg"
            >
              <FileText className="w-8 h-8 mb-2 text-blue-600" />
              <h3 className="mb-1 font-semibold text-gray-800 dark:text-white">
                User Guide
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Complete documentation for the LMS
              </p>
            </a>
            <a
              href="#"
              className="block p-4 transition-shadow bg-white border border-gray-200 rounded-xl dark:bg-gray-800 dark:border-gray-700 hover:shadow-lg"
            >
              <Video className="w-8 h-8 mb-2 text-blue-600" />
              <h3 className="mb-1 font-semibold text-gray-800 dark:text-white">
                Video Tutorials
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Watch step-by-step video guides
              </p>
            </a>
            <a
              href="#"
              className="block p-4 transition-shadow bg-white border border-gray-200 rounded-xl dark:bg-gray-800 dark:border-gray-700 hover:shadow-lg"
            >
              <MessageCircle className="w-8 h-8 mb-2 text-blue-600" />
              <h3 className="mb-1 font-semibold text-gray-800 dark:text-white">
                Community Forum
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Connect with other learners
              </p>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================
// SETTINGS PAGE COMPONENT
// ============================================
const SettingsPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("profile");
  const [profile, setProfile] = useState({
    name: user?.name || "John Smith",
    email: user?.email || "john@example.com",
    bio: "Instructor passionate about teaching technology and programming.",
    role: "Instructor",
    department: "Computer Science",
  });
  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    assignmentReminders: true,
    courseUpdates: true,
    marketingEmails: false,
  });
  const [privacy, setPrivacy] = useState({
    profileVisibility: "public",
    showEmail: true,
    showProgress: true,
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [isSaving, setIsSaving] = useState(false);

  const tabs = [
    { id: "profile", name: "Profile", icon: User },
    { id: "account", name: "Account", icon: Lock },
    { id: "notifications", name: "Notifications", icon: Bell },
    { id: "privacy", name: "Privacy", icon: Shield },
    { id: "appearance", name: "Appearance", icon: Palette },
  ];

  const handleSaveProfile = async () => {
    setIsSaving(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    showToast("Profile updated successfully!", "success");
    setIsSaving(false);
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      showToast("New passwords don't match", "error");
      return;
    }
    setIsSaving(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    showToast("Password changed successfully!", "success");
    setPasswordData({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
    setIsSaving(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 dark:bg-gray-800 dark:border-gray-700">
        <div className="px-6 py-4">
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white"
          >
            <ArrowLeft size={18} />
            <span>Back to Dashboard</span>
          </button>
        </div>
      </div>

      <div className="max-w-4xl px-6 py-8 mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
            Settings
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage your account settings and preferences
          </p>
        </div>

        <div className="flex flex-col gap-6 md:flex-row">
          {/* Sidebar */}
          <div className="w-full md:w-64">
            <div className="overflow-hidden bg-white border border-gray-200 rounded-xl dark:bg-gray-800 dark:border-gray-700">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center px-4 py-3 space-x-3 transition-colors ${
                    activeTab === tab.id
                      ? "bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400"
                      : "text-gray-600 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-700"
                  }`}
                >
                  <tab.icon size={18} />
                  <span className="text-sm font-medium">{tab.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="flex-1">
            <div className="p-6 bg-white border border-gray-200 rounded-xl dark:bg-gray-800 dark:border-gray-700">
              {/* Profile Tab */}
              {activeTab === "profile" && (
                <div>
                  <h2 className="mb-4 text-lg font-semibold text-gray-800 dark:text-white">
                    Profile Information
                  </h2>
                  <div className="space-y-4">
                    <div>
                      <label className="block mb-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                        Name
                      </label>
                      <input
                        type="text"
                        value={profile.name}
                        onChange={(e) =>
                          setProfile({ ...profile, name: e.target.value })
                        }
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block mb-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                        Email
                      </label>
                      <input
                        type="email"
                        value={profile.email}
                        onChange={(e) =>
                          setProfile({ ...profile, email: e.target.value })
                        }
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block mb-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                        Bio
                      </label>
                      <textarea
                        rows={3}
                        value={profile.bio}
                        onChange={(e) =>
                          setProfile({ ...profile, bio: e.target.value })
                        }
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block mb-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                        Department
                      </label>
                      <select
                        value={profile.department}
                        onChange={(e) =>
                          setProfile({ ...profile, department: e.target.value })
                        }
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option>Computer Science</option>
                        <option>Engineering</option>
                        <option>Business</option>
                        <option>Arts</option>
                      </select>
                    </div>
                    <button
                      onClick={handleSaveProfile}
                      disabled={isSaving}
                      className="px-4 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50"
                    >
                      {isSaving ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </div>
              )}

              {/* Account Tab */}
              {activeTab === "account" && (
                <div>
                  <h2 className="mb-4 text-lg font-semibold text-gray-800 dark:text-white">
                    Change Password
                  </h2>
                  <form onSubmit={handleChangePassword} className="space-y-4">
                    <div>
                      <label className="block mb-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                        Current Password
                      </label>
                      <input
                        type="password"
                        value={passwordData.currentPassword}
                        onChange={(e) =>
                          setPasswordData({
                            ...passwordData,
                            currentPassword: e.target.value,
                          })
                        }
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block mb-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                        New Password
                      </label>
                      <input
                        type="password"
                        value={passwordData.newPassword}
                        onChange={(e) =>
                          setPasswordData({
                            ...passwordData,
                            newPassword: e.target.value,
                          })
                        }
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block mb-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                        Confirm New Password
                      </label>
                      <input
                        type="password"
                        value={passwordData.confirmPassword}
                        onChange={(e) =>
                          setPasswordData({
                            ...passwordData,
                            confirmPassword: e.target.value,
                          })
                        }
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="px-4 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50"
                    >
                      {isSaving ? "Changing..." : "Change Password"}
                    </button>
                  </form>
                </div>
              )}

              {/* Notifications Tab */}
              {activeTab === "notifications" && (
                <div>
                  <h2 className="mb-4 text-lg font-semibold text-gray-800 dark:text-white">
                    Notification Preferences
                  </h2>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-800 dark:text-white">
                          Email Notifications
                        </p>
                        <p className="text-sm text-gray-500">
                          Receive email updates about your account
                        </p>
                      </div>
                      <button
                        onClick={() =>
                          setNotifications({
                            ...notifications,
                            emailNotifications:
                              !notifications.emailNotifications,
                          })
                        }
                        className={`relative w-11 h-6 rounded-full transition-colors ${
                          notifications.emailNotifications
                            ? "bg-blue-600"
                            : "bg-gray-300"
                        }`}
                      >
                        <div
                          className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                            notifications.emailNotifications
                              ? "left-6"
                              : "left-1"
                          }`}
                        ></div>
                      </button>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-800 dark:text-white">
                          Assignment Reminders
                        </p>
                        <p className="text-sm text-gray-500">
                          Get reminders for upcoming assignments
                        </p>
                      </div>
                      <button
                        onClick={() =>
                          setNotifications({
                            ...notifications,
                            assignmentReminders:
                              !notifications.assignmentReminders,
                          })
                        }
                        className={`relative w-11 h-6 rounded-full transition-colors ${
                          notifications.assignmentReminders
                            ? "bg-blue-600"
                            : "bg-gray-300"
                        }`}
                      >
                        <div
                          className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                            notifications.assignmentReminders
                              ? "left-6"
                              : "left-1"
                          }`}
                        ></div>
                      </button>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-800 dark:text-white">
                          Course Updates
                        </p>
                        <p className="text-sm text-gray-500">
                          Get notified about new course content
                        </p>
                      </div>
                      <button
                        onClick={() =>
                          setNotifications({
                            ...notifications,
                            courseUpdates: !notifications.courseUpdates,
                          })
                        }
                        className={`relative w-11 h-6 rounded-full transition-colors ${
                          notifications.courseUpdates
                            ? "bg-blue-600"
                            : "bg-gray-300"
                        }`}
                      >
                        <div
                          className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                            notifications.courseUpdates ? "left-6" : "left-1"
                          }`}
                        ></div>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Privacy Tab */}
              {activeTab === "privacy" && (
                <div>
                  <h2 className="mb-4 text-lg font-semibold text-gray-800 dark:text-white">
                    Privacy Settings
                  </h2>
                  <div className="space-y-4">
                    <div>
                      <label className="block mb-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                        Profile Visibility
                      </label>
                      <select
                        value={privacy.profileVisibility}
                        onChange={(e) =>
                          setPrivacy({
                            ...privacy,
                            profileVisibility: e.target.value,
                          })
                        }
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      >
                        <option>public</option>
                        <option>private</option>
                        <option>connections</option>
                      </select>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-800 dark:text-white">
                          Show Email on Profile
                        </p>
                      </div>
                      <button
                        onClick={() =>
                          setPrivacy({
                            ...privacy,
                            showEmail: !privacy.showEmail,
                          })
                        }
                        className={`relative w-11 h-6 rounded-full transition-colors ${
                          privacy.showEmail ? "bg-blue-600" : "bg-gray-300"
                        }`}
                      >
                        <div
                          className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                            privacy.showEmail ? "left-6" : "left-1"
                          }`}
                        ></div>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Appearance Tab */}
              {activeTab === "appearance" && (
                <div>
                  <h2 className="mb-4 text-lg font-semibold text-gray-800 dark:text-white">
                    Appearance
                  </h2>
                  <div className="space-y-4">
                    <div>
                      <label className="block mb-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                        Theme
                      </label>
                      <select className="w-full px-4 py-2 border border-gray-200 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                        <option>Light</option>
                        <option>Dark</option>
                        <option>System Default</option>
                      </select>
                    </div>
                    <div>
                      <label className="block mb-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                        Font Size
                      </label>
                      <select className="w-full px-4 py-2 border border-gray-200 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                        <option>Small</option>
                        <option>Medium</option>
                        <option>Large</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================
// INBOX PAGE COMPONENT
// ============================================
const InboxPage = () => {
  const navigate = useNavigate();
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [newMessage, setNewMessage] = useState("");
  const [showCompose, setShowCompose] = useState(false);
  const [composeData, setComposeData] = useState({
    to: "",
    subject: "",
    message: "",
  });
  const [activeFilter, setActiveFilter] = useState("all");

  const conversations = [
    {
      id: 1,
      name: "Dr. Sarah Johnson",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330",
      role: "Course Instructor",
      lastMessage:
        "Great job on your assignment! I've provided some feedback...",
      timestamp: "2 hours ago",
      unread: true,
      online: true,
    },
    {
      id: 2,
      name: "Prof. Michael Chen",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d",
      role: "Department Head",
      lastMessage:
        "The course materials have been updated. Please review them.",
      timestamp: "Yesterday",
      unread: false,
      online: false,
    },
    {
      id: 3,
      name: "Emma Watson",
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80",
      role: "Student",
      lastMessage: "Thanks for the help! I understand now.",
      timestamp: "Yesterday",
      unread: false,
      online: true,
    },
    {
      id: 4,
      name: "James Rodriguez",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e",
      role: "Teaching Assistant",
      lastMessage: "The next assignment will be posted tomorrow.",
      timestamp: "2 days ago",
      unread: true,
      online: false,
    },
  ];

  const messages = [
    {
      id: 1,
      sender: "Dr. Sarah Johnson",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330",
      content:
        "Hello! I've reviewed your latest assignment. Great work overall!",
      timestamp: "10:30 AM",
      isOwn: false,
    },
    {
      id: 2,
      sender: "You",
      content:
        "Thank you! I worked really hard on it. Any suggestions for improvement?",
      timestamp: "10:35 AM",
      isOwn: true,
    },
    {
      id: 3,
      sender: "Dr. Sarah Johnson",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330",
      content:
        "Your code structure is good, but consider adding more comments for complex functions. Also, try to implement error handling for edge cases.",
      timestamp: "10:42 AM",
      isOwn: false,
    },
    {
      id: 4,
      sender: "You",
      content:
        "That's really helpful! I'll add more comments and error handling.",
      timestamp: "10:45 AM",
      isOwn: true,
    },
  ];

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;
    console.log("Sending message:", newMessage);
    showToast("Message sent!", "success");
    setNewMessage("");
  };

  const handleComposeSend = () => {
    console.log("Sending email:", composeData);
    showToast("Message sent successfully!", "success");
    setShowCompose(false);
    setComposeData({ to: "", subject: "", message: "" });
  };

  const filters = [
    { id: "all", name: "All Messages", count: conversations.length },
    {
      id: "unread",
      name: "Unread",
      count: conversations.filter((c) => c.unread).length,
    },
    { id: "important", name: "Important", count: 2 },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 dark:bg-gray-800 dark:border-gray-700">
        <div className="flex items-center justify-between px-6 py-4">
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white"
          >
            <ArrowLeft size={18} />
            <span>Back to Dashboard</span>
          </button>
          <button
            onClick={() => setShowCompose(true)}
            className="flex items-center px-4 py-2 space-x-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700"
          >
            <Edit2 size={16} />
            <span>Compose</span>
          </button>
        </div>
      </div>

      <div className="max-w-6xl px-6 py-8 mx-auto">
        <div className="flex flex-col gap-6 lg:flex-row">
          {/* Conversation List */}
          <div className="w-full lg:w-96">
            <div className="overflow-hidden bg-white border border-gray-200 rounded-xl dark:bg-gray-800 dark:border-gray-700">
              <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                <div className="relative">
                  <SearchIcon
                    className="absolute text-gray-400 transform -translate-y-1/2 left-3 top-1/2"
                    size={18}
                  />
                  <input
                    type="text"
                    placeholder="Search messages..."
                    className="w-full py-2 pl-10 pr-4 bg-gray-100 border-0 rounded-lg dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="flex mt-3 space-x-2">
                  {filters.map((filter) => (
                    <button
                      key={filter.id}
                      onClick={() => setActiveFilter(filter.id)}
                      className={`px-3 py-1 text-sm rounded-full transition-colors ${
                        activeFilter === filter.id
                          ? "bg-blue-600 text-white"
                          : "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400"
                      }`}
                    >
                      {filter.name} ({filter.count})
                    </button>
                  ))}
                </div>
              </div>
              <div className="h-[calc(100vh-300px)] overflow-y-auto">
                {conversations.map((conv) => (
                  <button
                    key={conv.id}
                    onClick={() => setSelectedConversation(conv)}
                    className={`w-full p-4 text-left border-b border-gray-100 dark:border-gray-700 transition-colors hover:bg-gray-50 dark:hover:bg-gray-700 ${
                      selectedConversation?.id === conv.id
                        ? "bg-blue-50 dark:bg-blue-900/20"
                        : ""
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      <div className="relative">
                        <img
                          src={conv.avatar}
                          alt={conv.name}
                          className="w-10 h-10 rounded-full"
                        />
                        {conv.online && (
                          <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full ring-2 ring-white"></div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="font-semibold text-gray-800 truncate dark:text-white">
                            {conv.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {conv.timestamp}
                          </p>
                        </div>
                        <p className="mb-1 text-xs text-gray-500">
                          {conv.role}
                        </p>
                        <p className="text-sm text-gray-600 truncate dark:text-gray-400">
                          {conv.lastMessage}
                        </p>
                      </div>
                      {conv.unread && (
                        <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Message Thread */}
          <div className="flex-1">
            {selectedConversation ? (
              <div className="bg-white border border-gray-200 rounded-xl dark:bg-gray-800 dark:border-gray-700 h-[calc(100vh-200px)] flex flex-col">
                {/* Conversation Header */}
                <div className="flex items-center p-4 space-x-3 border-b border-gray-200 dark:border-gray-700">
                  <img
                    src={selectedConversation.avatar}
                    alt={selectedConversation.name}
                    className="w-10 h-10 rounded-full"
                  />
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-800 dark:text-white">
                      {selectedConversation.name}
                    </h3>
                    <p className="text-xs text-gray-500">
                      {selectedConversation.role}
                    </p>
                  </div>
                  <button className="p-2 text-gray-600 rounded-lg hover:bg-gray-100 dark:text-gray-400">
                    <Phone size={18} />
                  </button>
                  <button className="p-2 text-gray-600 rounded-lg hover:bg-gray-100 dark:text-gray-400">
                    <VideoIcon size={18} />
                  </button>
                </div>

                {/* Messages */}
                <div className="flex-1 p-4 space-y-4 overflow-y-auto">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${
                        msg.isOwn ? "justify-end" : "justify-start"
                      }`}
                    >
                      <div
                        className={`max-w-[70%] ${
                          msg.isOwn ? "items-end" : "items-start"
                        }`}
                      >
                        <div
                          className={`p-3 rounded-2xl ${
                            msg.isOwn
                              ? "bg-blue-600 text-white"
                              : "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white"
                          }`}
                        >
                          <p className="text-sm">{msg.content}</p>
                        </div>
                        <p className="mt-1 text-xs text-gray-500">
                          {msg.timestamp}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Message Input */}
                <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex items-center space-x-2">
                    <button className="p-2 text-gray-600 rounded-lg hover:bg-gray-100 dark:text-gray-400">
                      <Paperclip size={18} />
                    </button>
                    <button className="p-2 text-gray-600 rounded-lg hover:bg-gray-100 dark:text-gray-400">
                      <Image size={18} />
                    </button>
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyPress={(e) =>
                        e.key === "Enter" && handleSendMessage()
                      }
                      placeholder="Type a message..."
                      className="flex-1 px-4 py-2 bg-gray-100 border-0 rounded-lg dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      onClick={handleSendMessage}
                      className="p-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700"
                    >
                      <Send size={18} />
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-gray-200 rounded-xl dark:bg-gray-800 dark:border-gray-700 h-[calc(100vh-200px)] flex items-center justify-center">
                <div className="text-center">
                  <Mail size={48} className="mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                    Select a conversation
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Choose a conversation from the list to start messaging
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Compose Modal */}
      {showCompose && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-lg bg-white shadow-xl dark:bg-gray-800 rounded-xl">
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                New Message
              </h3>
              <button
                onClick={() => setShowCompose(false)}
                className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-4 space-y-4">
              <input
                type="text"
                placeholder="To:"
                value={composeData.to}
                onChange={(e) =>
                  setComposeData({ ...composeData, to: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-200 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                placeholder="Subject"
                value={composeData.subject}
                onChange={(e) =>
                  setComposeData({ ...composeData, subject: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-200 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <textarea
                rows={6}
                placeholder="Message"
                value={composeData.message}
                onChange={(e) =>
                  setComposeData({ ...composeData, message: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-200 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex justify-end p-4 space-x-2 border-t border-gray-200 dark:border-gray-700">
              <button
                onClick={() => setShowCompose(false)}
                className="px-4 py-2 text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 dark:text-gray-400"
              >
                Cancel
              </button>
              <button
                onClick={handleComposeSend}
                className="px-4 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700"
              >
                Send Message
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================
// MAIN DASHBOARD COMPONENT (Updated - Removed Moon and Bell)
// ============================================
const Dashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading: authLoading, logout } = useAuth();
  const [timeRange, setTimeRange] = useState("month");
  const [selectedCourse, setSelectedCourse] = useState("all");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    totalStudents: 0,
    studentsChange: 0,
    studentsThisMonth: 0,
    activeCourses: 0,
    coursesChange: 0,
    draftCourses: 0,
    completionRate: 0,
    completionChange: 0,
    completionStatus: "",
    learningHours: 0,
    hoursChange: 0,
    hoursPeriod: "",
  });
  const [enrollmentData, setEnrollmentData] = useState([]);
  const [coursePerformance, setCoursePerformance] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [weeklyActivity, setWeeklyActivity] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [
        statsData,
        enrollmentDataRes,
        courseData,
        categoriesData,
        activityData,
        recentData,
      ] = await Promise.all([
        apiService.getDashboardStats(),
        apiService.getEnrollmentTrends(timeRange),
        apiService.getCoursePerformance(selectedCourse),
        apiService.getCourseCategories(),
        apiService.getWeeklyActivity(),
        apiService.getRecentActivities(),
      ]);
      setStats(statsData);
      setEnrollmentData(enrollmentDataRes);
      setCoursePerformance(courseData);
      setCategoryData(categoriesData);
      setWeeklyActivity(activityData);
      setRecentActivities(recentData);
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
      setError(err.message);
      showToast("Failed to load dashboard data", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchDashboardData();
    setIsRefreshing(false);
    showToast("Dashboard updated with latest data", "success");
  };

  useEffect(() => {
    fetchDashboardData();
  }, [timeRange, selectedCourse]);

  const formatDate = () => {
    return new Date().toLocaleString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      month: "short",
      day: "numeric",
    });
  };

  const handleNavigation = (path) => navigate(path);
  const isActiveRoute = (path) => location.pathname === path;

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <Loader className="w-12 h-12 mx-auto mb-4 text-blue-600 animate-spin" />
          <p className="text-gray-600 dark:text-gray-400">
            Loading dashboard data...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen transition-colors duration-300 bg-gray-50 dark:bg-gray-900">
      <div
        id="global-toast"
        className="fixed z-50 hidden bottom-4 right-4"
      ></div>

      {/* Navigation Bar */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700">
        <div className="px-6 py-3">
          <div className="flex items-center justify-between">
            <div
              onClick={() => handleNavigation("/dashboard")}
              className="flex items-center space-x-2 cursor-pointer"
            >
              <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl">
                <span className="text-xl font-bold text-white">AI</span>
              </div>
              <h1 className="text-xl font-bold text-transparent bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text">
                LMS Dashboard
              </h1>
            </div>

            <nav className="items-center hidden space-x-1 md:flex">
              <NavLink
                icon={<Home size={18} />}
                label="Dashboard"
                active={isActiveRoute("/dashboard")}
                onClick={() => handleNavigation("/dashboard")}
              />
              <NavLink
                icon={<BookOpen size={18} />}
                label="Courses"
                active={isActiveRoute("/courses")}
                onClick={() => handleNavigation("/courses")}
              />

              <NavLink
                icon={<CheckSquare size={18} />}
                label="Assignments"
                active={isActiveRoute("/assignments")}
                onClick={() => handleNavigation("/assignments")}
              />
              <NavLink
                icon={<ClockIcon size={18} />}
                label="Attendance"
                active={isActiveRoute("/attendance")}
                onClick={() => handleNavigation("/attendance")}
              />
              <NavLink
                icon={<BarChart size={18} />}
                label="Analytics"
                active={isActiveRoute("/analytics")}
                onClick={() => handleNavigation("/analytics")}
              />
              <NavLink
                icon={<Bot size={18} />}
                label="Chatbot"
                active={isActiveRoute("/chatbot")}
                onClick={() => handleNavigation("/chatbot")}
              />
              <NavLink
                icon={<HelpCircle size={18} />}
                label="Help"
                active={isActiveRoute("/help")}
                onClick={() => handleNavigation("/help")}
              />
            </nav>

            <div className="flex items-center space-x-3">
              <div className="relative hidden lg:block">
                <Search className="absolute w-4 h-4 text-gray-400 -translate-y-1/2 left-3 top-1/2" />
                <input
                  type="text"
                  placeholder="Search..."
                  className="w-56 py-1.5 pl-9 pr-3 text-sm bg-gray-100 border-0 rounded-lg dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                />
              </div>

              {/* Removed Moon icon - Theme toggle removed */}

              <button
                onClick={handleRefresh}
                className="p-2 transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                disabled={isRefreshing}
              >
                <RefreshCw
                  size={18}
                  className={`text-gray-600 dark:text-gray-300 ${
                    isRefreshing ? "animate-spin" : ""
                  }`}
                />
              </button>

              {/* Removed Notification Bell - No bell icon */}

              {/* Profile Menu */}
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center space-x-2 focus:outline-none"
                >
                  <img
                    src={
                      user?.avatar ||
                      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
                    }
                    alt={user?.name}
                    className="w-8 h-8 rounded-full ring-2 ring-blue-500"
                  />
                  <div className="hidden text-left md:block">
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
                      {user?.name || "John Smith"}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {user?.role || "Instructor"}
                    </p>
                  </div>
                  <ChevronDown size={14} className="text-gray-500" />
                </button>
                {showUserMenu && (
                  <div className="absolute right-0 z-50 w-48 py-1 mt-2 bg-white border border-gray-200 rounded-lg shadow-xl dark:bg-gray-800 dark:border-gray-700">
                    <button
                      onClick={() => handleNavigation("/profile")}
                      className="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      <User size={14} className="mr-2" /> Profile
                    </button>
                    <button
                      onClick={() => handleNavigation("/settings")}
                      className="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      <Settings size={14} className="mr-2" /> Settings
                    </button>
                    <button
                      onClick={() => handleNavigation("/inbox")}
                      className="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      <Mail size={14} className="mr-2" /> Inbox
                    </button>
                    <div className="my-1 border-t border-gray-200 dark:border-gray-700"></div>
                    <button
                      onClick={logout}
                      className="flex items-center w-full px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      <LogOut size={14} className="mr-2" /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="p-6">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="mb-2 text-2xl font-bold text-gray-800 dark:text-white">
            Welcome back, {user?.name?.split(" ")[0] || "John"}! 👋
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Here's what's happening with your courses today. Last updated:{" "}
            {formatDate()}
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 gap-5 mb-8 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={Users}
            title="Total Students"
            value={stats.totalStudents.toLocaleString()}
            change={stats.studentsChange}
            color="bg-blue-500"
            subtitle={`+${stats.studentsThisMonth} this month`}
          />
          <StatCard
            icon={BookOpen}
            title="Active Courses"
            value={stats.activeCourses}
            change={stats.coursesChange}
            color="bg-green-500"
            subtitle={`${stats.draftCourses} in draft`}
          />
          <StatCard
            icon={TrendingUp}
            title="Completion Rate"
            value={`${stats.completionRate}%`}
            change={stats.completionChange}
            color="bg-purple-500"
            subtitle={stats.completionStatus}
          />
          <StatCard
            icon={Clock}
            title="Learning Hours"
            value={`${stats.learningHours}k`}
            change={stats.hoursChange}
            color="bg-orange-500"
            subtitle={stats.hoursPeriod}
          />
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 gap-6 mb-8 lg:grid-cols-3">
          <div className="p-5 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 lg:col-span-2 rounded-xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <BarChart3 size={18} className="text-blue-600" />
                <h3 className="font-semibold text-gray-800 dark:text-white">
                  Enrollment Trends
                </h3>
              </div>
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                className="px-2 py-1 text-sm bg-gray-100 border-0 rounded-lg dark:bg-gray-700 dark:text-white"
              >
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                <option value="year">This Year</option>
              </select>
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={enrollmentData}>
                <defs>
                  <linearGradient
                    id="studentsGradient"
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
                  stroke={
                    document.documentElement.classList.contains("dark")
                      ? "#374151"
                      : "#f0f0f0"
                  }
                />
                <XAxis
                  dataKey="month"
                  stroke={
                    document.documentElement.classList.contains("dark")
                      ? "#9CA3AF"
                      : "#888"
                  }
                />
                <YAxis
                  stroke={
                    document.documentElement.classList.contains("dark")
                      ? "#9CA3AF"
                      : "#888"
                  }
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor:
                      document.documentElement.classList.contains("dark")
                        ? "#1F2937"
                        : "#fff",
                    border: "none",
                    borderRadius: "8px",
                  }}
                />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="students"
                  stroke="#3B82F6"
                  fill="url(#studentsGradient)"
                  name="Enrolled Students"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="p-5 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 rounded-xl">
            <div className="flex items-center mb-4 space-x-2">
              <PieChartIcon size={18} className="text-purple-600" />
              <h3 className="font-semibold text-gray-800 dark:text-white">
                Course Categories
              </h3>
            </div>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) =>
                    `${name} ${(percent * 100).toFixed(0)}%`
                  }
                >
                  {categoryData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={
                        entry.color ||
                        ["#3B82F6", "#10B981", "#F59E0B", "#EF4444"][index % 4]
                      }
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="p-5 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 rounded-xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800 dark:text-white">
              Recent Activity
            </h3>
            <button
              onClick={() => handleNavigation("/activities")}
              className="text-sm text-blue-600 hover:underline"
            >
              View All
            </button>
          </div>
          <div className="space-y-3">
            {recentActivities.map((activity) => (
              <div
                key={activity.id}
                className="flex items-start p-2 space-x-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50"
              >
                <img
                  src={activity.avatar}
                  alt={activity.user}
                  className="w-8 h-8 rounded-full"
                />
                <div className="flex-1">
                  <p className="text-sm text-gray-800 dark:text-gray-200">
                    <span className="font-medium">{activity.user}</span>{" "}
                    {activity.action}{" "}
                    <span className="font-medium text-blue-600 dark:text-blue-400">
                      {activity.course}
                    </span>
                  </p>
                  <p className="text-xs text-gray-500">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};

// ============================================
// HELPER COMPONENTS
// ============================================
const NavLink = ({ icon, label, active = false, onClick }) => (
  <button
    onClick={onClick}
    className={`flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
      active
        ? "text-blue-600 bg-blue-50 dark:bg-blue-900/20 dark:text-blue-400"
        : "text-gray-600 hover:text-gray-900 hover:bg-gray-100 dark:text-gray-300 dark:hover:text-white dark:hover:bg-gray-700"
    }`}
  >
    <span className="mr-2">{icon}</span>
    {label}
  </button>
);

const StatCard = ({ icon: Icon, title, value, change, color, subtitle }) => (
  <div className="p-5 transition-all duration-300 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 rounded-xl hover:shadow-lg">
    <div className="flex items-center justify-between mb-3">
      <div className={`p-2 rounded-lg ${color}`}>
        <Icon size={20} className="text-white" />
      </div>
      <span
        className={`text-sm font-medium ${
          change >= 0 ? "text-green-600" : "text-red-600"
        }`}
      >
        {change > 0 ? "↑" : "↓"} {Math.abs(change)}%
      </span>
    </div>
    <h3 className="mb-1 text-xs text-gray-600 dark:text-gray-400">{title}</h3>
    <p className="text-2xl font-bold text-gray-800 dark:text-white">{value}</p>
    {subtitle && <p className="mt-1 text-xs text-gray-500">{subtitle}</p>}
  </div>
);

const showToast = (message, type = "info") => {
  const toastEl = document.getElementById("global-toast");
  if (toastEl) {
    toastEl.className = `fixed bottom-4 right-4 px-4 py-2 rounded-lg shadow-lg z-50 transition-all ${
      type === "success"
        ? "bg-green-600"
        : type === "error"
        ? "bg-red-600"
        : "bg-blue-600"
    } text-white text-sm`;
    toastEl.innerHTML = message;
    toastEl.style.display = "block";
    setTimeout(() => {
      toastEl.style.opacity = "0";
      setTimeout(() => {
        toastEl.style.display = "none";
        toastEl.style.opacity = "1";
      }, 300);
    }, 3000);
  }
};

// ============================================
// EXPORTS
// ============================================
export { Dashboard, HelpPage, SettingsPage, InboxPage };
export default Dashboard;
