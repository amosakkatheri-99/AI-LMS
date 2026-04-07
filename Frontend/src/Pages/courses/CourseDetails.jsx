import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { getCourse, deleteCourse, getCourseVideos } from "../../api/courseApi";
import { enrollCourse } from "../../api/enrollmentApi";
import { useAuth } from "../../hooks/useAuth";
import {
  BookOpen,
  Users,
  Clock,
  Star,
  Calendar,
  Download,
  Edit,
  Trash2,
  Play,
  FileText,
  CheckCircle,
  Award,
  ChevronLeft,
  Share2,
  Globe,
  Lock,
  Video,
  MessageCircle,
  BarChart3,
  Sparkles,
  AlertTriangle,
  Youtube,
  List,
} from "lucide-react";
import { formatDate } from "../../utils/helper";
import { showToast } from "../../utils/toast";

export default function CourseDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  const [videos, setVideos] = useState(null);
  const [loadingVideos, setLoadingVideos] = useState(false);
  const [playlistData, setPlaylistData] = useState(null); // New state for playlist

  // Fetch course details
  useEffect(() => {
    const fetchCourse = async () => {
      try {
        setLoading(true);
        console.log("Fetching course with ID:", id);
        const res = await getCourse(id);
        console.log("Course data received:", res.data);
        setCourse(res.data);
      } catch (error) {
        console.error("Error fetching course:", error);
        showToast.error("Failed to load course details");
      } finally {
        setLoading(false);
      }
    };
    fetchCourse();
  }, [id]);

  // Fetch videos from separate endpoint
  useEffect(() => {
    const fetchVideos = async () => {
      if (!course) return;

      // Check if course has YouTube content
      if (course.videoSource === "youtube") {
        try {
          setLoadingVideos(true);
          console.log("Fetching videos from API endpoint...");
          const res = await getCourseVideos(id);
          console.log("Videos API response:", res.data);

          if (res.data && res.data.videos) {
            const videosData = res.data.videos;

            // 🔹 FIXED: Handle playlist response
            if (videosData.type === "playlist") {
              console.log("This is a YouTube playlist:", videosData);
              setPlaylistData({
                type: "playlist",
                playlistId: videosData.playlistId,
                embedUrl: videosData.embedUrl,
                courseTitle: res.data.courseTitle,
              });
              setVideos(null);
            }
            // Handle individual videos
            else if (videosData.type === "individual" && videosData.videos) {
              console.log(
                `Found ${videosData.videos.length} individual videos`
              );
              setVideos(videosData.videos);
              setPlaylistData(null);
            }
            // Handle array response
            else if (Array.isArray(videosData) && videosData.length > 0) {
              console.log(`Found ${videosData.length} videos (array format)`);
              setVideos(videosData);
              setPlaylistData(null);
            } else {
              console.log("No videos found in API response");
              setVideos([]);
              setPlaylistData(null);
            }
          } else {
            setVideos([]);
            setPlaylistData(null);
          }
        } catch (error) {
          console.error("Error fetching videos:", error);
          setVideos([]);
          setPlaylistData(null);
        } finally {
          setLoadingVideos(false);
        }
      }
    };

    fetchVideos();
  }, [id, course]);

  const handleDelete = async () => {
    try {
      await deleteCourse(id);
      showToast.success("Course deleted successfully");
      navigate("/courses");
    } catch (error) {
      console.error("Error deleting course:", error);
      showToast.error("Failed to delete course");
    }
  };

  const handleEnroll = async () => {
    setEnrolling(true);
    try {
      console.log("Enrolling in course:", id);
      const response = await enrollCourse(id);
      console.log("Enroll response:", response);

      if (response?.success) {
        showToast.success("Successfully enrolled in course! 🎉");
        const updatedCourse = await getCourse(id);
        setCourse(updatedCourse.data);
      } else {
        showToast.error(response?.message || "Failed to enroll");
      }
    } catch (error) {
      console.error("Error enrolling:", error);
      showToast.error(error.response?.data?.message || "Failed to enroll");
    } finally {
      setEnrolling(false);
    }
  };

  const canEdit =
    user?.role === "admin" || user?._id === course?.instructor?._id;

  // Helper function to check if videos exist
  const hasVideos = () => {
    if (playlistData) return true;
    if (videos && Array.isArray(videos) && videos.length > 0) return true;
    return false;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 border-4 border-blue-600 rounded-full border-t-transparent animate-spin"></div>
          <p className="text-gray-600 dark:text-gray-400">
            Loading course details...
          </p>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen p-6 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-md p-8 mx-auto text-center bg-white shadow-lg dark:bg-gray-800 rounded-xl">
          <AlertTriangle className="w-16 h-16 mx-auto mb-4 text-yellow-400" />
          <h3 className="mb-2 text-xl font-semibold text-gray-800 dark:text-white">
            Course not found
          </h3>
          <p className="mb-6 text-gray-600 dark:text-gray-400">
            The course you're looking for doesn't exist or has been removed.
          </p>
          <Link
            to="/courses"
            className="inline-block px-6 py-2 text-white transition-colors bg-blue-600 rounded-lg hover:bg-blue-700"
          >
            Back to Courses
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen transition-colors duration-300 bg-gray-50 dark:bg-gray-900">
      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 animate-fadeIn">
          <div className="max-w-md p-6 mx-4 bg-white dark:bg-gray-800 rounded-xl animate-scaleIn">
            <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-red-500" />
            <h3 className="mb-2 text-xl font-bold text-center text-gray-800 dark:text-white">
              Delete Course
            </h3>
            <p className="mb-6 text-center text-gray-600 dark:text-gray-400">
              Are you sure you want to delete "{course.title}"? This action
              cannot be undone.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 px-4 py-2 transition-colors border border-gray-200 rounded-lg dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 px-4 py-2 text-white transition-colors bg-red-600 rounded-lg hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700">
        <div className="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
          <div className="py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Link
                  to="/courses"
                  className="p-2 transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                </Link>
                <div>
                  <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                    {course.title}
                  </h1>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Course ID: {course._id.slice(-8)}
                  </p>
                </div>
              </div>

              {canEdit && (
                <div className="flex items-center space-x-2">
                  <button className="p-2 transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
                    <Share2 className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                  </button>
                  <Link to={`/courses/edit/${course._id}`}>
                    <button className="flex items-center px-4 py-2 space-x-2 transition-colors border border-gray-200 rounded-lg dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700">
                      <Edit className="w-4 h-4" />
                      <span>Edit</span>
                    </button>
                  </Link>
                  <button
                    onClick={() => setShowDeleteModal(true)}
                    className="flex items-center px-4 py-2 space-x-2 text-white transition-colors bg-red-600 rounded-lg hover:bg-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete</span>
                  </button>
                </div>
              )}
            </div>

            {/* Tabs */}
            <div className="flex mt-4 space-x-6">
              {[
                "overview",
                "curriculum",
                "instructor",
                "reviews",
                "analytics",
              ].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`pb-2 text-sm font-medium capitalize border-b-2 transition-colors ${
                    activeTab === tab
                      ? "border-blue-600 text-blue-600 dark:text-blue-400"
                      : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-4 py-8 mx-auto max-w-7xl sm:px-6 lg:px-8">
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Main Content */}
            <div className="space-y-6 lg:col-span-2">
              {/* Course Image */}
              <div className="overflow-hidden bg-white border border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 rounded-xl">
                <img
                  src={course.thumbnail || "/public/maxresdefault.jpg"}
                  alt={course.title}
                  className="object-cover w-full h-80"
                />
              </div>

              {/* Description */}
              <div className="p-6 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 rounded-xl">
                <h2 className="mb-4 text-xl font-bold text-gray-800 dark:text-white">
                  About this course
                </h2>
                <p className="leading-relaxed text-gray-600 dark:text-gray-300">
                  {course.description}
                </p>
              </div>

              {/* What you'll learn */}
              <div className="p-6 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 rounded-xl">
                <h2 className="mb-4 text-xl font-bold text-gray-800 dark:text-white">
                  What you'll learn
                </h2>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {(course.learningObjectives || []).map((item, index) => (
                    <div key={index} className="flex items-start space-x-2">
                      <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-600 dark:text-gray-300">
                        {item}
                      </span>
                    </div>
                  ))}
                  {(!course.learningObjectives ||
                    course.learningObjectives.length === 0) && (
                    <p className="text-gray-500 dark:text-gray-400">
                      No learning objectives specified
                    </p>
                  )}
                </div>
              </div>

              {/* Prerequisites */}
              {course.prerequisites && course.prerequisites.length > 0 && (
                <div className="p-6 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 rounded-xl">
                  <h2 className="mb-4 text-xl font-bold text-gray-800 dark:text-white">
                    Prerequisites
                  </h2>
                  <ul className="space-y-2">
                    {course.prerequisites.map((prereq, index) => (
                      <li key={index} className="flex items-start space-x-2">
                        <div className="w-1.5 h-1.5 bg-gray-400 rounded-full mt-2"></div>
                        <span className="text-gray-600 dark:text-gray-300">
                          {prereq}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Course Info Card */}
              <div className="p-6 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 rounded-xl">
                <h3 className="mb-4 font-semibold text-gray-800 dark:text-white">
                  Course Information
                </h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">
                      Category
                    </span>
                    <span className="font-medium text-gray-800 dark:text-white">
                      {course.category || "General"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">
                      Level
                    </span>
                    <span
                      className={`font-medium ${
                        course.level === "beginner"
                          ? "text-green-600"
                          : course.level === "intermediate"
                          ? "text-yellow-600"
                          : "text-red-600"
                      }`}
                    >
                      {course.level || "Beginner"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">
                      Duration
                    </span>
                    <span className="font-medium text-gray-800 dark:text-white">
                      {course.duration || "8 weeks"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">
                      Students
                    </span>
                    <span className="font-medium text-gray-800 dark:text-white">
                      {course.enrolledStudents || 0}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">
                      Rating
                    </span>
                    <div className="flex items-center space-x-1">
                      <Star className="w-4 h-4 text-yellow-400 fill-current" />
                      <span className="font-medium text-gray-800 dark:text-white">
                        {course.rating || "4.5"}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">
                      Last Updated
                    </span>
                    <span className="font-medium text-gray-800 dark:text-white">
                      {course.updatedAt ? formatDate(course.updatedAt) : "N/A"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">
                      Language
                    </span>
                    <span className="font-medium text-gray-800 dark:text-white">
                      {course.language || "English"}
                    </span>
                  </div>
                </div>

                <hr className="my-4 border-gray-200 dark:border-gray-700" />

                {/* Price and Enrollment */}
                <div className="mb-4">
                  {course.price > 0 ? (
                    <div className="flex items-baseline space-x-2">
                      <span className="text-3xl font-bold text-gray-800 dark:text-white">
                        ${course.price}
                      </span>
                      {course.originalPrice && (
                        <span className="text-lg text-gray-400 line-through">
                          ${course.originalPrice}
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="text-2xl font-bold text-green-600 dark:text-green-400">
                      Free
                    </span>
                  )}
                </div>

                <button
                  onClick={handleEnroll}
                  disabled={enrolling}
                  className="w-full py-3 font-medium text-white transition-all duration-300 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:shadow-lg hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {enrolling ? (
                    <div className="flex items-center justify-center space-x-2">
                      <div className="w-4 h-4 border-2 border-white rounded-full border-t-transparent animate-spin"></div>
                      <span>Enrolling...</span>
                    </div>
                  ) : (
                    "Enroll Now"
                  )}
                </button>
              </div>

              {/* YouTube Videos Section - FIXED */}
              // Update the YouTube Videos Section in your CourseDetails.jsx (around line 400-450)

{/* YouTube Videos Section - FIXED */}
{course?.videoSource === "youtube" && (
  <div className="p-6 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 rounded-xl">
    <div className="flex items-center mb-6 space-x-2">
      <Youtube className="w-6 h-6 text-red-600" />
      <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
        Course Videos
      </h2>
    </div>

    {loadingVideos ? (
      <div className="flex items-center justify-center py-12">
        <div className="w-8 h-8 border-4 border-red-600 rounded-full border-t-transparent animate-spin"></div>
      </div>
    ) : hasVideos() ? (
      <>
        {/* Handle Playlist Display */}
        {playlistData && (
          <div className="space-y-4">
            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
              <p className="text-blue-700 dark:text-blue-300 font-medium">
                📺 YouTube Playlist
              </p>
              <p className="text-sm text-blue-600 dark:text-blue-400 mt-1">
                Playlist ID: {playlistData.playlistId}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                Full playlist with all course videos. Use the playlist icon to browse all videos.
              </p>
            </div>
            
            {/* 🔹 FIXED: Proper YouTube Playlist Embed */}
            <div className="aspect-video bg-black rounded-lg overflow-hidden">
              <iframe
                src={`https://www.youtube.com/embed/videoseries?list=${playlistData.playlistId}&autoplay=0&rel=0&modestbranding=1`}
                title={playlistData.courseTitle || "Course Playlist"}
                className="w-full h-full"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            </div>
            
            {/* 🔹 ADDED: Alternative direct playlist link */}
            <div className="mt-4 text-center">
              <a
                href={`https://www.youtube.com/playlist?list=${playlistData.playlistId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-2 text-sm text-red-600 hover:text-red-700"
              >
                <Youtube className="w-4 h-4" />
                <span>Open Playlist on YouTube</span>
              </a>
            </div>
          </div>
        )}
        
        {/* Handle Individual Videos */}
        {videos && Array.isArray(videos) && videos.length > 0 && (
          <div className="space-y-4">
            <p className="text-gray-600 dark:text-gray-400">
              {videos.length} video(s) available
            </p>
            <div className="space-y-6">
              {videos.map((video, index) => (
                <div key={video.id || index} className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                  {/* 🔹 FIXED: Proper YouTube Video Embed */}
                  <div className="aspect-video bg-black">
                    <iframe
                      src={`https://www.youtube.com/embed/${video.id}?autoplay=0&rel=0&modestbranding=1`}
                      title={video.title || `Video ${index + 1}`}
                      className="w-full h-full"
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    ></iframe>
                  </div>
                  <div className="p-4">
                    <p className="font-medium text-gray-800 dark:text-white">
                      {video.title || `Video ${index + 1}`}
                    </p>
                    {video.duration && (
                      <p className="text-sm text-gray-500 mt-1">
                        Duration: {video.duration}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </>
    ) : (
      <div className="text-center py-8">
        <List className="w-12 h-12 mx-auto mb-3 text-gray-400" />
        <p className="text-gray-500 dark:text-gray-400">
          No videos available for this course yet.
        </p>
        {canEdit && (
          <Link
            to={`/courses/edit/${course._id}`}
            className="inline-block mt-4 px-4 py-2 text-sm text-blue-600 hover:text-blue-700"
          >
            Add videos to this course
          </Link>
        )}
      </div>
    )}
  </div>
)}

              {/* Instructor Info */}
              {course.instructor && (
                <div className="p-6 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 rounded-xl">
                  <h3 className="mb-4 font-semibold text-gray-800 dark:text-white">
                    Instructor
                  </h3>
                  <div className="flex items-center space-x-4">
                    <img
                      src={
                        course.instructor.avatar ||
                        "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
                      }
                      alt={course.instructor.name}
                      className="object-cover w-16 h-16 rounded-full"
                    />
                    <div>
                      <p className="text-lg font-medium text-gray-800 dark:text-white">
                        {course.instructor.name}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {course.instructor.title || "Course Instructor"}
                      </p>
                      <div className="flex items-center mt-2 space-x-2">
                        <div className="flex items-center space-x-1">
                          <Star className="w-4 h-4 text-yellow-400 fill-current" />
                          <span className="text-sm text-gray-600 dark:text-gray-300">
                            4.8
                          </span>
                        </div>
                        <span className="text-sm text-gray-400">•</span>
                        <span className="text-sm text-gray-600 dark:text-gray-300">
                          12 courses
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Other tabs */}
        {activeTab === "curriculum" && (
          <div className="p-6 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 rounded-xl">
            <h2 className="mb-4 text-xl font-bold text-gray-800 dark:text-white">
              Course Curriculum
            </h2>
            {hasVideos() ? (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Video Lessons</h3>
                <div className="space-y-2">
                  {playlistData && (
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <Youtube className="w-6 h-6 text-red-600" />
                        <div>
                          <p className="font-medium">YouTube Playlist</p>
                          <p className="text-sm text-gray-500">
                            Full playlist with all course videos
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                  {videos &&
                    Array.isArray(videos) &&
                    videos.map((video, index) => (
                      <div
                        key={index}
                        className="flex items-center p-3 border rounded-lg"
                      >
                        <Play className="w-5 h-5 mr-3 text-blue-600" />
                        <div>
                          <p className="font-medium">
                            {video.title || `Video ${index + 1}`}
                          </p>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            ) : (
              <p className="text-gray-600 dark:text-gray-400">
                Curriculum content will be displayed here.
              </p>
            )}
          </div>
        )}

        {activeTab === "instructor" && course.instructor && (
          <div className="p-6 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 rounded-xl">
            <h2 className="mb-4 text-xl font-bold text-gray-800 dark:text-white">
              About the Instructor
            </h2>
            <div className="flex items-start space-x-4">
              <img
                src={
                  course.instructor.avatar ||
                  "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
                }
                alt={course.instructor.name}
                className="object-cover w-24 h-24 rounded-full"
              />
              <div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                  {course.instructor.name}
                </h3>
                <p className="mb-4 text-gray-600 dark:text-gray-400">
                  {course.instructor.bio ||
                    "Experienced instructor passionate about teaching."}
                </p>
                <div className="flex space-x-4">
                  <div className="text-center">
                    <p className="text-xl font-bold text-gray-800 dark:text-white">
                      12
                    </p>
                    <p className="text-xs text-gray-500">Courses</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xl font-bold text-gray-800 dark:text-white">
                      2.5k
                    </p>
                    <p className="text-xs text-gray-500">Students</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xl font-bold text-gray-800 dark:text-white">
                      4.8
                    </p>
                    <p className="text-xs text-gray-500">Rating</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
