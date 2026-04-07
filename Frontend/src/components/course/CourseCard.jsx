import { Link } from "react-router-dom";
import { useState } from "react";
import {
  BookOpenIcon,
  UserGroupIcon,
  ClockIcon,
  ChevronRightIcon,
} from "@heroicons/react/24/outline";
import { StarIcon as StarIconSolid } from "@heroicons/react/24/solid";
import { StarIcon } from "@heroicons/react/24/outline";
import { truncateText } from "../../utils/helpers";

// ✅ Predefined colors instead of random generation
const CARD_COLORS = [
  "blue",
  "indigo",
  "purple",
  "pink",
  "red",
  "orange",
  "yellow",
  "green",
  "teal",
  "cyan",
];

// ✅ Pure function to get deterministic color based on ID
const getDeterministicColor = (id) => {
  if (!id) return "blue";
  // Use string to generate consistent number without Math.random()
  const sum = id.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return CARD_COLORS[sum % CARD_COLORS.length];
};

export default function CourseCard({
  course,
  onEnroll,
  onDelete,
  isInstructor = false,
}) {
  const [isHovered, setIsHovered] = useState(false);
  const [imageError, setImageError] = useState(false);

  // ✅ Deterministic color based on course ID (no Math.random)
  const cardColor = getDeterministicColor(course._id);

  // ✅ Calculate progress deterministically (replace with actual progress)
  const progress = course.progress || 0; // Should come from API/backend

  // Default course image based on category or deterministic fallback
  const getCourseImage = () => {
    if (course.thumbnail && !imageError) {
      return course.thumbnail;
    }

    const images = {
      programming:
        "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=400&auto=format",
      design:
        "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400&auto=format",
      business:
        "https://images.unsplash.com/photo-1664575602554-2087b04935a5?w=400&auto=format",
      marketing:
        "https://images.unsplash.com/photo-1557838923-2985c318be48?w=400&auto=format",
      default:
        "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=400&auto=format",
    };

    return images[course.category] || images.default;
  };

  const handleEnroll = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onEnroll?.(course._id);
  };

  const handleDelete = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onDelete?.(course._id);
  };

  return (
    <Link
      to={`/courses/${course._id}`}
      className="block group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        className={`
        relative bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden
        transform transition-all duration-300 ease-out
        ${isHovered ? "scale-105 shadow-2xl -translate-y-1" : "hover:shadow-xl"}
      `}
      >
        {/* Image Container */}
        <div className="relative h-48 overflow-hidden">
          {/* Course Image */}
          <img
            src={getCourseImage()}
            alt={course.title}
            className={`
              w-full h-full object-cover transition-transform duration-700
              ${isHovered ? "scale-110" : "group-hover:scale-105"}
            `}
            onError={() => setImageError(true)}
            loading="lazy"
          />

          {/* Gradient Overlay */}
          <div
            className={`
            absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent
            transition-opacity duration-300
            ${isHovered ? "opacity-100" : "opacity-60"}
          `}
          />

          {/* Category Badge */}
          {course.category && (
            <span className="absolute px-3 py-1 text-xs font-semibold text-gray-700 rounded-full shadow-lg top-3 left-3 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm dark:text-gray-200">
              {course.category}
            </span>
          )}

          {/* Level Badge */}
          {course.level && (
            <span
              className={`
              absolute top-3 right-3 px-3 py-1 text-xs font-semibold rounded-full shadow-lg
              ${
                course.level === "beginner"
                  ? "bg-green-500/90 text-white"
                  : course.level === "intermediate"
                  ? "bg-yellow-500/90 text-white"
                  : "bg-red-500/90 text-white"
              }
              backdrop-blur-sm
            `}
            >
              {course.level}
            </span>
          )}
        </div>

        {/* Content */}
        <div className="p-5">
          {/* Title */}
          <h3 className="mb-2 text-lg font-bold text-gray-900 transition-colors dark:text-white line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400">
            {course.title}
          </h3>

          {/* Description */}
          <p className="mb-4 text-sm text-gray-600 dark:text-gray-300 line-clamp-2">
            {truncateText(course.description, 100)}
          </p>

          {/* Instructor */}
          {course.instructor && (
            <div className="flex items-center gap-2 mb-4">
              <div
                className={`
                w-8 h-8 rounded-lg flex items-center justify-center text-white font-semibold text-sm
                bg-linear-to-br from-${cardColor}-500 to-${cardColor}-600
              `}
              >
                {course.instructor.name?.charAt(0) || "I"}
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Instructor
                </p>
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  {course.instructor.name || "Instructor Name"}
                </p>
              </div>
            </div>
          )}

          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-2 mb-4">
            {/* Duration */}
            <div className="flex flex-col items-center p-2 rounded-lg bg-gray-50 dark:bg-gray-700/50">
              <ClockIcon className="w-4 h-4 mb-1 text-gray-600 dark:text-gray-300" />
              <span className="text-xs font-medium text-gray-700 dark:text-gray-200">
                {course.duration || "6 weeks"}
              </span>
            </div>

            {/* Lessons */}
            <div className="flex flex-col items-center p-2 rounded-lg bg-gray-50 dark:bg-gray-700/50">
              <BookOpenIcon className="w-4 h-4 mb-1 text-gray-600 dark:text-gray-300" />
              <span className="text-xs font-medium text-gray-700 dark:text-gray-200">
                {course.lessons || 12} lessons
              </span>
            </div>

            {/* Students */}
            <div className="flex flex-col items-center p-2 rounded-lg bg-gray-50 dark:bg-gray-700/50">
              <UserGroupIcon className="w-4 h-4 mb-1 text-gray-600 dark:text-gray-300" />
              <span className="text-xs font-medium text-gray-700 dark:text-gray-200">
                {course.students || 0} students
              </span>
            </div>
          </div>

          {/* Progress Bar (if enrolled) */}
          {course.enrolled && (
            <div className="mb-4">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-gray-600 dark:text-gray-400">
                  Progress
                </span>
                <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                  {progress}%
                </span>
              </div>
              <div className="w-full h-2 overflow-hidden bg-gray-200 rounded-full dark:bg-gray-700">
                <div
                  className="h-full transition-all duration-500 rounded-full bg-linear-to-r from-blue-500 to-indigo-600"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {/* Rating */}
          {course.rating && (
            <div className="flex items-center gap-1 mb-4">
              <div className="flex">
                {[1, 2, 3, 4, 5].map((star) =>
                  star <= course.rating ? (
                    <StarIconSolid
                      key={star}
                      className="w-4 h-4 text-yellow-400"
                    />
                  ) : (
                    <StarIcon
                      key={star}
                      className="w-4 h-4 text-gray-300 dark:text-gray-600"
                    />
                  )
                )}
              </div>
              <span className="text-xs text-gray-600 dark:text-gray-400">
                ({course.reviews || 0} reviews)
              </span>
            </div>
          )}

          {/* Price and Actions */}
          <div className="flex items-center justify-between">
            {/* Price */}
            <div>
              {course.price ? (
                <div>
                  <span className="text-2xl font-bold text-gray-900 dark:text-white">
                    ${course.price}
                  </span>
                  {course.originalPrice && (
                    <span className="ml-2 text-sm text-gray-500 line-through">
                      ${course.originalPrice}
                    </span>
                  )}
                </div>
              ) : (
                <span className="text-lg font-semibold text-green-600 dark:text-green-400">
                  Free
                </span>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2">
              {course.enrolled ? (
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    window.location.href = `/courses/${course._id}/learn`;
                  }}
                  className="flex items-center gap-1 px-4 py-2 text-sm font-medium text-white transition-all duration-200 transform rounded-lg bg-linear-to-r from-blue-600 to-indigo-600 hover:shadow-lg hover:shadow-blue-500/30 hover:scale-105"
                >
                  Continue
                  <ChevronRightIcon className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={handleEnroll}
                  className="px-4 py-2 text-sm font-medium text-white transition-all duration-200 transform rounded-lg bg-linear-to-r from-green-600 to-emerald-600 hover:shadow-lg hover:shadow-green-500/30 hover:scale-105"
                >
                  Enroll Now
                </button>
              )}

              {/* Instructor Actions */}
              {isInstructor && (
                <button
                  onClick={handleDelete}
                  className="px-4 py-2 text-sm font-medium text-white transition-all duration-200 transform bg-red-600 rounded-lg hover:bg-red-700 hover:scale-105"
                >
                  Delete
                </button>
              )}
            </div>
          </div>

          {/* Hover Effect Indicator */}
          <div
            className={`
            absolute bottom-0 left-0 right-0 h-1 bg-linear-to-r from-blue-500 to-indigo-600
            transform transition-transform duration-300 origin-left
            ${isHovered ? "scale-x-100" : "scale-x-0"}
          `}
          />
        </div>
      </div>
    </Link>
  );
}
