import { useEffect, useState } from "react";
import { getCourses } from "../../api/courseApi";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { enrollCourse } from "../../api/enrollmentApi";
import { showToast } from "../../utils/toast";
import {
  BookOpen,
  Users,
  Clock,
  Star,
  Search,
  Filter,
  Plus,
  Grid,
  List,
  AlertCircle,
  Sparkles,
  ChevronDown,
  X,
  SlidersHorizontal,
  Youtube,
  PlayCircle,
} from "lucide-react";

export default function Courses() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState("grid");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedLevel, setSelectedLevel] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState("newest");
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 9,
    total: 0,
    pages: 0,
  });

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }
    fetchCourses();
  }, [pagination.page, sortBy, selectedCategory, selectedLevel, searchTerm]);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError("");

      const params = {
        page: pagination.page,
        limit: pagination.limit,
        sortBy:
          sortBy === "newest"
            ? "createdAt"
            : sortBy === "popular"
            ? "enrolledCount"
            : sortBy === "rating"
            ? "rating"
            : "createdAt",
        order: sortBy === "oldest" ? "asc" : "desc",
      };

      if (selectedCategory !== "all") params.category = selectedCategory;
      if (selectedLevel !== "all") params.level = selectedLevel;
      if (searchTerm) params.search = searchTerm;

      console.log("Fetching courses with params:", params);

      const res = await getCourses(params);

      console.log("API Response:", res);

      // Handle the actual API response structure
      if (res.success) {
        // The courses are directly in res.data (not res.data.data)
        const coursesData = res.data || [];

        console.log("Courses data:", coursesData);

        // Check if coursesData is an array
        if (Array.isArray(coursesData)) {
          setCourses(coursesData);
        } else {
          setCourses([]);
        }

        // Update pagination from the response
        setPagination((prev) => ({
          ...prev,
          total: res.pagination?.total || 0,
          pages: res.pagination?.pages || 0,
        }));
      } else {
        setCourses([]);
      }
    } catch (error) {
      console.error("Error fetching courses:", error);
      setError(error.response?.data?.message || "Failed to load courses");
    } finally {
      setLoading(false);
    }
  };

  // Handle course enrollment
  const handleEnroll = async (courseId, e) => {
    e.preventDefault(); // Prevent Link navigation
    e.stopPropagation(); // Stop event bubbling

    try {
      console.log("Enrolling in course:", courseId);
      const response = await enrollCourse(courseId);
      console.log("Enroll response:", response);

      if (response?.success) {
        showToast.success("Successfully enrolled in course! 🎉");
        // Refresh courses to update enrolled count
        fetchCourses();
      } else {
        showToast.error(response?.message || "Failed to enroll");
      }
    } catch (error) {
      console.error("Error enrolling:", error);
      showToast.error(error.response?.data?.message || "Failed to enroll");
    }
  };

  // Get unique categories and levels from courses
  const categories = [
    "all",
    ...new Set(courses.map((c) => c.category).filter(Boolean)),
  ];
  const levels = [
    "all",
    ...new Set(courses.map((c) => c.level).filter(Boolean)),
  ];

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedCategory("all");
    setSelectedLevel("all");
    setSortBy("newest");
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handlePageChange = (newPage) => {
    setPagination((prev) => ({ ...prev, page: newPage }));
    window.scrollTo(0, 0);
  };

  if (loading && courses.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 border-4 border-blue-600 rounded-full border-t-transparent animate-spin"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading courses...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen p-6 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-md p-8 mx-auto text-center bg-white shadow-lg dark:bg-gray-800 rounded-xl">
          <AlertCircle className="w-16 h-16 mx-auto mb-4 text-red-400" />
          <h3 className="mb-2 text-xl font-semibold text-gray-800 dark:text-white">
            Error Loading Courses
          </h3>
          <p className="mb-6 text-gray-600 dark:text-gray-400">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-2 text-white transition-colors bg-blue-600 rounded-lg hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen transition-colors duration-300 bg-gray-50 dark:bg-gray-900">
      <div className="px-4 py-8 mx-auto max-w-7xl sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 animate-fadeIn">
          <div className="flex flex-col gap-4 mb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="mb-2 text-3xl font-bold text-gray-800 dark:text-white">
                Explore Courses
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Discover and enroll in courses that match your interests
              </p>
            </div>
            {(user?.role === "instructor" || user?.role === "admin") && (
              <Link to="/courses/create">
                <button className="flex items-center justify-center w-full px-4 py-2 space-x-2 text-white transition-all duration-300 rounded-lg sm:w-auto bg-gradient-to-r from-blue-600 to-indigo-600 hover:shadow-lg hover:scale-105">
                  <Plus className="w-5 h-5" />
                  <span>Create Course</span>
                </button>
              </Link>
            )}
          </div>

          {/* Search and Filter Bar */}
          <div className="p-4 bg-white shadow-sm dark:bg-gray-800 rounded-xl">
            <div className="flex flex-col gap-4 lg:flex-row">
              {/* Search */}
              <div className="relative flex-1">
                <Search className="absolute w-5 h-5 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
                <input
                  type="text"
                  placeholder="Search courses by title, description, or tags..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full py-2 pl-10 pr-4 border-0 rounded-lg bg-gray-50 dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 dark:text-white"
                />
              </div>

              {/* Sort Dropdown */}
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-4 py-2 pr-10 border-0 rounded-lg appearance-none bg-gray-50 dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 dark:text-white"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="popular">Most Popular</option>
                  <option value="rating">Highest Rated</option>
                </select>
                <ChevronDown className="absolute w-4 h-4 text-gray-400 transform -translate-y-1/2 pointer-events-none right-3 top-1/2" />
              </div>

              {/* Filter Toggle Button */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center px-4 py-2 space-x-2 transition-colors rounded-lg lg:hidden bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600"
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span>Filters</span>
              </button>

              {/* View Toggle */}
              <div className="flex items-center border border-gray-200 rounded-lg dark:border-gray-700">
                <button
                  onClick={() => setViewMode("grid")}
                  className={`p-2 transition-colors ${
                    viewMode === "grid"
                      ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                      : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  }`}
                >
                  <Grid className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  className={`p-2 transition-colors ${
                    viewMode === "list"
                      ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                      : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  }`}
                >
                  <List className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Advanced Filters */}
            {(showFilters || window.innerWidth >= 1024) && (
              <div className="pt-4 mt-4 border-t border-gray-200 dark:border-gray-700 animate-slideDown">
                <div className="flex flex-wrap gap-4">
                  {/* Category Filter */}
                  {categories.length > 1 && (
                    <div className="flex items-center space-x-2">
                      <Filter className="w-4 h-4 text-gray-400" />
                      <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="px-3 py-1.5 bg-gray-50 dark:bg-gray-700 border-0 rounded-lg focus:ring-2 focus:ring-blue-500 dark:text-white"
                      >
                        {categories.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat === "all" ? "All Categories" : cat}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Level Filter */}
                  {levels.length > 1 && (
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-500">Level:</span>
                      <select
                        value={selectedLevel}
                        onChange={(e) => setSelectedLevel(e.target.value)}
                        className="px-3 py-1.5 bg-gray-50 dark:bg-gray-700 border-0 rounded-lg focus:ring-2 focus:ring-blue-500 dark:text-white"
                      >
                        {levels.map((level) => (
                          <option key={level} value={level}>
                            {level === "all" ? "All Levels" : level}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Clear Filters */}
                  {(searchTerm ||
                    selectedCategory !== "all" ||
                    selectedLevel !== "all") && (
                    <button
                      onClick={clearFilters}
                      className="flex items-center space-x-1 text-sm text-red-600 hover:text-red-700"
                    >
                      <X className="w-4 h-4" />
                      <span>Clear Filters</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Results Count */}
          <div className="mt-4 text-sm text-gray-500 dark:text-gray-400">
            Showing {courses.length} of {pagination.total} courses
          </div>
        </div>

        {/* Courses Grid/List */}
        {courses.length === 0 ? (
          <div className="py-12 text-center bg-white shadow-sm dark:bg-gray-800 rounded-xl animate-fadeIn">
            <BookOpen className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <h3 className="mb-2 text-xl font-semibold text-gray-700 dark:text-gray-300">
              No courses found
            </h3>
            <p className="mb-6 text-gray-500 dark:text-gray-400">
              Try adjusting your search or filters
            </p>
            <button
              onClick={clearFilters}
              className="px-6 py-2 text-white transition-colors bg-blue-600 rounded-lg hover:bg-blue-700"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <>
            <div
              className={
                viewMode === "grid"
                  ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                  : "space-y-4"
              }
            >
              {courses.map((course, index) => (
                <Link
                  to={`/courses/${course._id}`}
                  key={course._id}
                  className="group animate-fadeIn"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div
                    className={`bg-white dark:bg-gray-800 rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 overflow-hidden ${
                      viewMode === "list" ? "flex flex-col sm:flex-row" : ""
                    }`}
                  >
                    {/* Course Image with YouTube Badge */}
                    <div
                      className={`relative overflow-hidden ${
                        viewMode === "list" ? "sm:w-48 h-48 sm:h-auto" : "h-48"
                      }`}
                    >
                      <img
                        src={
                          course.thumbnail ||
                          `https://images.unsplash.com/photo-${
                            [
                              "1516321318423-f06f85e504b3",
                              "1461749280684-dccba630e2f6",
                              "1522202176988-66273c2fd55f",
                              "1531482611969-25f3ab4a7c5d",
                              "1519383336089-5a84c6a8e4b4",
                            ][index % 5]
                          }?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80`
                        }
                        alt={course.title}
                        className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-110"
                        onError={(e) => {
                          e.target.src =
                            "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80";
                        }}
                      />

                      {/* YouTube Badge */}
                      {course.videoSource === "youtube" && (
                        <div className="absolute top-3 right-3">
                          <div className="bg-red-600 text-white p-1.5 rounded-full shadow-lg">
                            <Youtube className="w-4 h-4" />
                          </div>
                        </div>
                      )}

                      {/* Category Badge */}
                      <span className="absolute px-2 py-1 text-xs font-medium rounded-full top-3 left-3 bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm">
                        {course.category || "General"}
                      </span>
                    </div>

                    {/* Course Content */}
                    <div className="flex-1 p-6">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          {/* Level Badge */}
                          {course.level && (
                            <span
                              className={`inline-block px-2 py-1 text-xs font-medium rounded-full mb-2 ${
                                course.level === "beginner"
                                  ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300"
                                  : course.level === "intermediate"
                                  ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300"
                                  : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300"
                              }`}
                            >
                              {course.level}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center space-x-1">
                          <Star className="w-4 h-4 text-yellow-400 fill-current" />
                          <span className="text-sm text-gray-600 dark:text-gray-300">
                            {course.rating || "4.5"}
                          </span>
                        </div>
                      </div>

                      <h2 className="mb-2 text-xl font-bold text-gray-800 transition-colors dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400">
                        {course.title}
                      </h2>
                      <p className="mb-4 text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                        {course.description}
                      </p>

                      {/* Video Count Indicator */}
                      {course.videoSource === "youtube" &&
                        course.youtubeVideoIds && (
                          <div className="flex items-center mb-3 space-x-1 text-sm text-red-600">
                            <PlayCircle className="w-4 h-4" />
                            <span>
                              {course.youtubeVideoIds.length} video lessons
                            </span>
                          </div>
                        )}

                      {/* Tags */}
                      {course.tags && course.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-4">
                          {course.tags.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="px-2 py-1 text-xs text-gray-600 bg-gray-100 rounded-full dark:bg-gray-700 dark:text-gray-300"
                            >
                              #{tag}
                            </span>
                          ))}
                          {course.tags.length > 3 && (
                            <span className="px-2 py-1 text-xs text-gray-600 bg-gray-100 rounded-full dark:bg-gray-700 dark:text-gray-300">
                              +{course.tags.length - 3}
                            </span>
                          )}
                        </div>
                      )}

                      {/* Course Stats */}
                      <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
                        <div className="flex items-center space-x-4">
                          <div className="flex items-center space-x-1">
                            <Users className="w-4 h-4" />
                            <span>{course.enrolledCount || 0}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Clock className="w-4 h-4" />
                            <span>{course.duration || "Self-paced"}</span>
                          </div>
                        </div>

                        {/* Price */}
                        {course.price > 0 ? (
                          <span className="font-semibold text-gray-800 dark:text-white">
                            ${course.price}
                          </span>
                        ) : (
                          <span className="font-medium text-green-600 dark:text-green-400">
                            Free
                          </span>
                        )}
                      </div>

                      {/* Enroll Button */}
                      <div className="mt-4">
                        <button
                          onClick={(e) => handleEnroll(course._id, e)}
                          className="w-full py-2 text-white transition-all duration-300 transform rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:shadow-lg hover:scale-105"
                        >
                          Enroll Now
                        </button>
                      </div>

                      {/* Progress Bar (if enrolled) */}
                      {course.progress > 0 && (
                        <div className="mt-4">
                          <div className="flex items-center justify-between mb-1 text-sm">
                            <span className="text-gray-600 dark:text-gray-400">
                              Progress
                            </span>
                            <span className="font-medium text-blue-600 dark:text-blue-400">
                              {course.progress}%
                            </span>
                          </div>
                          <div className="w-full h-2 overflow-hidden bg-gray-200 rounded-full dark:bg-gray-700">
                            <div
                              className="h-full transition-all duration-500 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600"
                              style={{ width: `${course.progress}%` }}
                            ></div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="flex justify-center mt-8 space-x-2">
                <button
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page === 1}
                  className="px-4 py-2 border border-gray-200 rounded-lg dark:border-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  Previous
                </button>
                {[...Array(pagination.pages)].map((_, i) => (
                  <button
                    key={i}
                    onClick={() => handlePageChange(i + 1)}
                    className={`px-4 py-2 rounded-lg ${
                      pagination.page === i + 1
                        ? "bg-blue-600 text-white"
                        : "border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page === pagination.pages}
                  className="px-4 py-2 border border-gray-200 rounded-lg dark:border-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
