import { useState, useRef, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { submitAssignment, getAssignment } from "../../api/assignmentApi";
import { useAuth } from "../../hooks/useAuth";
import {
  FileText,
  Upload,
  X,
  CheckCircle,
  AlertCircle,
  Clock,
  Calendar,
  Award,
  ChevronLeft,
  Download,
  Eye,
  Paperclip,
  FileIcon,
  Image as ImageIcon,
  FileArchive,
  FileCode,
  FileSpreadsheet,
  FileJson,
} from "lucide-react";
import { formatDate, getRelativeTime } from "../../utils/helpers";
import { showToast } from "../../utils/toast";

export default function Submission() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [assignment, setAssignment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [files, setFiles] = useState([]);
  const [textSubmission, setTextSubmission] = useState("");
  const [submissionType, setSubmissionType] = useState("file");
  const [isDragging, setIsDragging] = useState(false);
  const [errors, setErrors] = useState({});
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchAssignment();
  }, [id]);

  const fetchAssignment = async () => {
    try {
      setLoading(true);
      const res = await getAssignment(id);
      setAssignment(res.data);
      if (res.data.submissionType) {
        setSubmissionType(res.data.submissionType);
      }
    } catch (error) {
      console.error("Error fetching assignment:", error);
      showToast.error("Failed to load assignment details");
      navigate("/assignments");
    } finally {
      setLoading(false);
    }
  };

  const validateFiles = (newFiles) => {
    const maxSize = (assignment?.maxFileSize || 10) * 1024 * 1024;
    const allowedTypes = assignment?.allowedFileTypes || [
      ".pdf",
      ".doc",
      ".docx",
      ".txt",
      ".zip",
    ];

    const validFiles = [];
    const errors = [];

    newFiles.forEach((file) => {
      // Check file size
      if (file.size > maxSize) {
        errors.push(
          `${file.name} exceeds the maximum file size of ${
            assignment?.maxFileSize || 10
          }MB`
        );
        return;
      }

      // Check file type
      const fileExtension = `.${file.name.split(".").pop().toLowerCase()}`;
      if (!allowedTypes.some((type) => fileExtension === type.toLowerCase())) {
        errors.push(`${file.name} has an unsupported file type`);
        return;
      }

      validFiles.push(file);
    });

    if (errors.length > 0) {
      setErrors({ files: errors });
    }

    return validFiles;
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);

    const droppedFiles = Array.from(e.dataTransfer.files);
    const validFiles = validateFiles(droppedFiles);
    setFiles((prev) => [...prev, ...validFiles]);
  };

  const handleFileSelect = (e) => {
    const selectedFiles = Array.from(e.target.files);
    const validFiles = validateFiles(selectedFiles);
    setFiles((prev) => [...prev, ...validFiles]);
  };

  const removeFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setErrors({});
  };

  const getFileIcon = (fileName) => {
    const extension = fileName.split(".").pop().toLowerCase();

    if (["jpg", "jpeg", "png", "gif", "svg"].includes(extension)) {
      return <ImageIcon className="w-5 h-5 text-purple-500" />;
    } else if (["pdf"].includes(extension)) {
      return <FileText className="w-5 h-5 text-red-500" />;
    } else if (["doc", "docx"].includes(extension)) {
      return <FileText className="w-5 h-5 text-blue-500" />;
    } else if (["xls", "xlsx", "csv"].includes(extension)) {
      return <FileSpreadsheet className="w-5 h-5 text-green-500" />;
    } else if (["zip", "rar", "7z"].includes(extension)) {
      return <FileArchive className="w-5 h-5 text-yellow-500" />;
    } else if (
      ["js", "ts", "py", "java", "cpp", "html", "css"].includes(extension)
    ) {
      return <FileCode className="w-5 h-5 text-indigo-500" />;
    } else if (["json", "xml", "yaml"].includes(extension)) {
      return <FileJson className="w-5 h-5 text-orange-500" />;
    } else {
      return <FileIcon className="w-5 h-5 text-gray-500" />;
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submissionType === "file" && files.length === 0) {
      setErrors({ submit: "Please upload at least one file" });
      return;
    }

    if (submissionType === "text" && !textSubmission.trim()) {
      setErrors({ submit: "Please enter your submission text" });
      return;
    }

    setSubmitting(true);

    try {
      const formData = new FormData();

      if (submissionType === "file") {
        files.forEach((file, index) => {
          formData.append(`file-${index}`, file);
        });
        formData.append("type", "file");
      } else {
        formData.append("text", textSubmission);
        formData.append("type", "text");
      }

      formData.append("assignmentId", id);
      formData.append("studentId", user?._id);

      await submitAssignment(formData);
      showToast.success("Assignment submitted successfully! 🎉");
      navigate(`/assignments/${id}`);
    } catch (error) {
      console.error("Error submitting assignment:", error);
      showToast.error(
        error.response?.data?.message || "Failed to submit assignment"
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 border-4 border-blue-600 rounded-full border-t-transparent animate-spin"></div>
          <p className="text-gray-600 dark:text-gray-400">
            Loading assignment...
          </p>
        </div>
      </div>
    );
  }

  if (!assignment) return null;

  const isLate = new Date(assignment.dueDate) < new Date();
  const daysLeft = Math.ceil(
    (new Date(assignment.dueDate) - new Date()) / (1000 * 60 * 60 * 24)
  );

  return (
    <div className="min-h-screen transition-colors duration-300 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-4xl px-4 py-8 mx-auto sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center mb-8 space-x-4">
          <Link
            to={`/assignments/${id}`}
            className="p-2 transition-colors rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700"
          >
            <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
          </Link>
          <div>
            <h1 className="mb-2 text-3xl font-bold text-gray-800 dark:text-white">
              Submit Assignment
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              {assignment.title}
            </p>
          </div>
        </div>

        {/* Assignment Info Card */}
        <div className="p-6 mb-6 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 rounded-xl">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="mb-2 text-lg font-semibold text-gray-800 dark:text-white">
                {assignment.title}
              </h2>
              <p className="mb-4 text-gray-600 dark:text-gray-400">
                {assignment.description}
              </p>
            </div>
            {assignment.points && (
              <div className="flex items-center px-3 py-1 space-x-1 bg-blue-100 rounded-full dark:bg-blue-900/30">
                <Award className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                  {assignment.points} points
                </span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="flex items-center space-x-2 text-sm">
              <Calendar className="w-4 h-4 text-gray-400" />
              <span className="text-gray-600 dark:text-gray-300">
                Due: {formatDate(assignment.dueDate)}
              </span>
            </div>
            <div className="flex items-center space-x-2 text-sm">
              <Clock className="w-4 h-4 text-gray-400" />
              <span className="text-gray-600 dark:text-gray-300">
                {getRelativeTime(assignment.dueDate)}
              </span>
            </div>
            {assignment.submissionType && (
              <div className="flex items-center space-x-2 text-sm">
                <Upload className="w-4 h-4 text-gray-400" />
                <span className="text-gray-600 capitalize dark:text-gray-300">
                  {assignment.submissionType} submission
                </span>
              </div>
            )}
          </div>

          {/* Late Submission Warning */}
          {isLate && (
            <div className="p-4 mt-4 border border-red-200 rounded-lg bg-red-50 dark:bg-red-900/20 dark:border-red-800">
              <div className="flex items-start space-x-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-red-800 dark:text-red-300">
                    Late Submission
                  </p>
                  <p className="text-sm text-red-700 dark:text-red-400">
                    This assignment is overdue. Your submission may be marked as
                    late.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Due Soon Warning */}
          {!isLate && daysLeft <= 3 && (
            <div className="p-4 mt-4 border border-yellow-200 rounded-lg bg-yellow-50 dark:bg-yellow-900/20 dark:border-yellow-800">
              <div className="flex items-start space-x-3">
                <Clock className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-yellow-800 dark:text-yellow-300">
                    Due Soon
                  </p>
                  <p className="text-sm text-yellow-700 dark:text-yellow-400">
                    This assignment is due in {daysLeft}{" "}
                    {daysLeft === 1 ? "day" : "days"}.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Submission Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Submission Type Toggle (if both allowed) */}
          {assignment.submissionType === "both" && (
            <div className="p-6 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 rounded-xl">
              <h3 className="mb-4 text-sm font-medium text-gray-700 dark:text-gray-300">
                Submission Type
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {["file", "text"].map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setSubmissionType(type)}
                    className={`
                      p-4 border-2 rounded-lg transition-all duration-200 capitalize
                      ${
                        submissionType === type
                          ? "border-blue-600 bg-blue-50 dark:bg-blue-900/20"
                          : "border-gray-200 dark:border-gray-700 hover:border-gray-300"
                      }
                    `}
                  >
                    <Upload
                      className={`w-6 h-6 mx-auto mb-2 ${
                        submissionType === type
                          ? "text-blue-600"
                          : "text-gray-400"
                      }`}
                    />
                    <span
                      className={`text-sm ${
                        submissionType === type
                          ? "text-blue-600"
                          : "text-gray-600"
                      }`}
                    >
                      {type === "file" ? "Upload File" : "Write Text"}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* File Upload */}
          {(assignment.submissionType === "file" ||
            submissionType === "file") && (
            <div className="p-6 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 rounded-xl">
              <h3 className="mb-4 text-sm font-medium text-gray-700 dark:text-gray-300">
                Upload Files
              </h3>

              {/* Drag & Drop Zone */}
              <div
                ref={fileInputRef}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`
                  relative p-8 text-center border-2 border-dashed rounded-lg cursor-pointer
                  transition-all duration-200
                  ${
                    isDragging
                      ? "border-blue-600 bg-blue-50 dark:bg-blue-900/20"
                      : "border-gray-300 dark:border-gray-700 hover:border-blue-500"
                  }
                `}
              >
                <input
                  type="file"
                  multiple
                  onChange={handleFileSelect}
                  className="hidden"
                  ref={fileInputRef}
                />
                <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Drag & drop files here or click to browse
                </p>
                <p className="mt-1 text-xs text-gray-400">
                  Max file size: {assignment.maxFileSize || 10}MB
                </p>
                {assignment.allowedFileTypes && (
                  <p className="mt-2 text-xs text-gray-400">
                    Allowed types: {assignment.allowedFileTypes.join(", ")}
                  </p>
                )}
              </div>

              {/* File List */}
              {files.length > 0 && (
                <div className="mt-4 space-y-2">
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Selected Files ({files.length})
                  </h4>
                  {files.map((file, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50 group"
                    >
                      <div className="flex items-center space-x-3">
                        {getFileIcon(file.name)}
                        <div>
                          <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            {file.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {formatFileSize(file.size)}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFile(index)}
                        className="p-1 text-gray-400 transition-colors rounded-lg hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Text Submission */}
          {(assignment.submissionType === "text" ||
            submissionType === "text") && (
            <div className="p-6 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 rounded-xl">
              <h3 className="mb-4 text-sm font-medium text-gray-700 dark:text-gray-300">
                Your Submission
              </h3>
              <textarea
                value={textSubmission}
                onChange={(e) => setTextSubmission(e.target.value)}
                rows={10}
                placeholder="Write your assignment submission here..."
                className="w-full px-4 py-3 border border-gray-200 rounded-lg dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              />
              <p className="mt-2 text-sm text-right text-gray-500 dark:text-gray-400">
                {textSubmission.length} characters
              </p>
            </div>
          )}

          {/* Error Display */}
          {errors.submit && (
            <div className="p-4 border border-red-200 rounded-lg bg-red-50 dark:bg-red-900/20 dark:border-red-800">
              <p className="text-sm text-red-700 dark:text-red-300">
                {errors.submit}
              </p>
            </div>
          )}

          {errors.files && (
            <div className="p-4 border border-red-200 rounded-lg bg-red-50 dark:bg-red-900/20 dark:border-red-800">
              <h4 className="mb-2 text-sm font-medium text-red-800 dark:text-red-300">
                File Upload Errors:
              </h4>
              <ul className="space-y-1">
                {errors.files.map((error, index) => (
                  <li
                    key={index}
                    className="text-sm text-red-700 dark:text-red-400"
                  >
                    • {error}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Submit Button */}
          <div className="flex items-center justify-end space-x-4">
            <Link
              to={`/assignments/${id}`}
              className="px-6 py-2 transition-colors border border-gray-200 rounded-lg dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={
                submitting ||
                (submissionType === "file" && files.length === 0) ||
                (submissionType === "text" && !textSubmission.trim())
              }
              className="flex items-center px-6 py-2 space-x-2 text-white transition-all duration-300 rounded-lg bg-gradient-to-r from-green-600 to-blue-600 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white rounded-full border-t-transparent animate-spin"></div>
                  <span>Submitting...</span>
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4" />
                  <span>Submit Assignment</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
