import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ClockIcon,
  DocumentTextIcon,
  UserIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  CalendarIcon,
  ArrowTopRightOnSquareIcon,
  DocumentArrowDownIcon,
} from "@heroicons/react/24/outline";
// ✅ Remove unused user import
import {
  formatDate,
  getRelativeTime,
  truncateText,
  getDeterministicColor,
} from "../../utils/helpers";
import Button from "../common/Button";

export default function AssignmentCard({
  assignment,
  onViewDetails,
  onSubmit,
  isInstructor = false,
}) {
  const [isExpanded, setIsExpanded] = useState(false);

  const cardColor = getDeterministicColor(assignment._id);
  const dueDate = new Date(assignment.dueDate);
  const now = new Date();
  const isOverdue = dueDate < now;
  const isDueSoon = !isOverdue && dueDate - now < 24 * 60 * 60 * 1000; // 24 hours

  // Get status badge color and icon
  const getStatusInfo = () => {
    if (assignment.status === "graded") {
      return {
        color: "green",
        icon: CheckCircleIcon,
        text: "Graded",
        bgClass: "bg-green-100 dark:bg-green-900/30",
        textClass: "text-green-700 dark:text-green-300",
      };
    }
    if (assignment.status === "submitted") {
      return {
        color: "blue",
        icon: DocumentTextIcon,
        text: "Submitted",
        bgClass: "bg-blue-100 dark:bg-blue-900/30",
        textClass: "text-blue-700 dark:text-blue-300",
      };
    }
    if (isOverdue) {
      return {
        color: "red",
        icon: ExclamationCircleIcon,
        text: "Overdue",
        bgClass: "bg-red-100 dark:bg-red-900/30",
        textClass: "text-red-700 dark:text-red-300",
      };
    }
    if (isDueSoon) {
      return {
        color: "yellow",
        icon: ClockIcon,
        text: "Due Soon",
        bgClass: "bg-yellow-100 dark:bg-yellow-900/30",
        textClass: "text-yellow-700 dark:text-yellow-300",
      };
    }
    return {
      color: "gray",
      icon: ClockIcon,
      text: "Pending",
      bgClass: "bg-gray-100 dark:bg-gray-700",
      textClass: "text-gray-700 dark:text-gray-300",
    };
  };

  const StatusInfo = getStatusInfo();
  const StatusIcon = StatusInfo.icon;

  return (
    <div
      className={`
        relative bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden
        transition-all duration-300 hover:shadow-xl border-l-4
        ${isExpanded ? "scale-[1.02]" : ""}
        border-l-${StatusInfo.color}-500
      `}
      onMouseEnter={() => setIsExpanded(true)}
      onMouseLeave={() => setIsExpanded(false)}
    >
      <div className="p-6">
        {/* Header with Status */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h3 className="text-lg font-bold text-gray-900 transition-colors dark:text-white group-hover:text-blue-600">
                {assignment.title}
              </h3>

              {/* Status Badge */}
              <span
                className={`
                inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium
                ${StatusInfo.bgClass} ${StatusInfo.textClass}
              `}
              >
                <StatusIcon className="w-3 h-3" />
                {StatusInfo.text}
              </span>
            </div>

            {/* Course Info */}
            {assignment.course && (
              <Link
                to={`/courses/${assignment.course._id}`}
                className="inline-flex items-center gap-1 mb-3 text-sm text-blue-600 dark:text-blue-400 hover:underline"
              >
                <DocumentTextIcon className="w-4 h-4" />
                {assignment.course.title}
              </Link>
            )}
          </div>

          {/* Grade if available */}
          {assignment.grade !== undefined && (
            <div className="text-right">
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {assignment.grade}%
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400">
                Grade
              </div>
            </div>
          )}
        </div>

        {/* Description */}
        <p className="mb-4 text-gray-600 dark:text-gray-300">
          {isExpanded
            ? assignment.description
            : truncateText(assignment.description, 150)}
        </p>

        {/* Meta Information Grid */}
        <div className="grid grid-cols-2 gap-4 mb-4 md:grid-cols-4">
          {/* Due Date */}
          <div className="flex items-center gap-2">
            <CalendarIcon
              className={`w-4 h-4 ${
                isOverdue ? "text-red-500" : "text-gray-400"
              }`}
            />
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Due Date
              </p>
              <p
                className={`text-sm font-medium ${
                  isOverdue
                    ? "text-red-600 dark:text-red-400"
                    : "text-gray-900 dark:text-white"
                }`}
              >
                {formatDate(assignment.dueDate)}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {getRelativeTime(assignment.dueDate)}
              </p>
            </div>
          </div>

          {/* Total Points */}
          <div className="flex items-center gap-2">
            <DocumentTextIcon className="w-4 h-4 text-gray-400" />
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Total Points
              </p>
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                {assignment.points || 100} pts
              </p>
            </div>
          </div>

          {/* Submissions */}
          {isInstructor && (
            <div className="flex items-center gap-2">
              <UserIcon className="w-4 h-4 text-gray-400" />
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Submissions
                </p>
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  {assignment.submissionCount || 0} /{" "}
                  {assignment.totalStudents || 0}
                </p>
              </div>
            </div>
          )}

          {/* Created By */}
          {assignment.createdBy && (
            <div className="flex items-center gap-2">
              <div
                className={`
                w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-medium
                bg-${cardColor}-500
              `}
              >
                {assignment.createdBy.name?.charAt(0) || "I"}
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Instructor
                </p>
                <p className="text-sm font-medium text-gray-900 truncate dark:text-white max-w-24">
                  {/* ✅ Changed from max-w-[100px] to max-w-24 (96px) */}
                  {assignment.createdBy.name || "Instructor"}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Files/Attachments */}
        {assignment.attachments && assignment.attachments.length > 0 && (
          <div className="mb-4">
            <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">
              Attachments
            </p>
            <div className="flex flex-wrap gap-2">
              {assignment.attachments.map((file, index) => (
                <a
                  key={index}
                  href={file.url}
                  download
                  className="inline-flex items-center gap-1 px-3 py-1 text-xs text-gray-700 transition-colors bg-gray-100 rounded-lg dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                >
                  <DocumentArrowDownIcon className="w-3 h-3" />
                  {file.name || "Attachment"}
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onViewDetails?.(assignment._id)}
            icon={ArrowTopRightOnSquareIcon}
            iconPosition="right"
          >
            View Details
          </Button>

          {!isInstructor && !assignment.submitted && !isOverdue && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => onSubmit?.(assignment._id)}
            >
              Submit Assignment
            </Button>
          )}

          {!isInstructor && assignment.submitted && (
            <div className="flex items-center gap-2">
              <CheckCircleIcon className="w-5 h-5 text-green-500" />
              <span className="text-sm text-green-600 dark:text-green-400">
                Submitted {formatDate(assignment.submittedAt)}
              </span>
            </div>
          )}

          {isInstructor && (
            <Button
              variant="success"
              size="sm"
              onClick={() => onViewDetails?.(assignment._id, "grade")}
            >
              View Submissions
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
