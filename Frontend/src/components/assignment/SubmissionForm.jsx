import { useState, useRef } from "react";
import {
  DocumentArrowUpIcon,
  XMarkIcon,
  DocumentTextIcon,
  PaperClipIcon,
  CheckCircleIcon,
  CloudArrowUpIcon,
  ExclamationCircleIcon,
} from "@heroicons/react/24/outline";
import Button from "../common/Button";
import Input from "../common/Input";

export default function SubmissionForm({ onSubmit, assignment, onCancel }) {
  const [files, setFiles] = useState([]);
  const [textSubmission, setTextSubmission] = useState("");
  const [submissionType, setSubmissionType] = useState("file"); // 'file' or 'text'
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({});
  const fileInputRef = useRef(null);

  const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
  const ALLOWED_TYPES = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text/plain",
    "image/jpeg",
    "image/png",
    "application/zip",
  ];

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
    validateAndAddFiles(droppedFiles);
  };

  const handleFileSelect = (e) => {
    const selectedFiles = Array.from(e.target.files);
    validateAndAddFiles(selectedFiles);
  };

  const validateAndAddFiles = (newFiles) => {
    const validFiles = newFiles.filter((file) => {
      // Check file size
      if (file.size > MAX_FILE_SIZE) {
        alert(`File ${file.name} is too large. Maximum size is 10MB`);
        return false;
      }

      // Check file type
      if (
        !ALLOWED_TYPES.includes(file.type) &&
        !file.name.match(/\.(pdf|doc|docx|txt|jpg|png|zip)$/i)
      ) {
        alert(`File ${file.name} type is not allowed`);
        return false;
      }

      return true;
    });

    // ✅ Fix: Move Date.now() to event handler (not during render)
    // Use a counter or index-based approach for keys
    validFiles.forEach((file, index) => {
      // Use index + timestamp in handler, but timestamp is okay here because it's in event handler
      const fileId = `file-${Date.now()}-${index}-${file.name}`;
      setUploadProgress((prev) => ({
        ...prev,
        [fileId]: 0,
      }));

      // Simulate progress
      const interval = setInterval(() => {
        setUploadProgress((prev) => {
          const currentProgress = prev[fileId] || 0;
          if (currentProgress >= 100) {
            clearInterval(interval);
            return prev;
          }
          return {
            ...prev,
            [fileId]: Math.min(currentProgress + 10, 100),
          };
        });
      }, 200);
    });

    setFiles((prev) => [...prev, ...validFiles]);
  };

  const removeFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submissionType === "file" && files.length === 0) {
      alert("Please upload at least one file");
      return;
    }

    if (submissionType === "text" && !textSubmission.trim()) {
      alert("Please enter your submission text");
      return;
    }

    const formData = new FormData();

    if (submissionType === "file") {
      files.forEach((file) => {
        formData.append("files", file);
      });
    } else {
      formData.append("text", textSubmission);
    }

    formData.append("type", submissionType);

    await onSubmit(formData);
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  // ✅ Fix: Generate file IDs in a way that doesn't break during render
  // Use a combination of index and file properties that are stable
  const getFileId = (file, index) => {
    return `file-${index}-${file.name}-${file.size}`;
  };

  return (
    <div className="p-6 bg-white shadow-lg dark:bg-gray-800 rounded-xl">
      <h3 className="mb-2 text-xl font-bold text-gray-900 dark:text-white">
        Submit Assignment
      </h3>

      {assignment && (
        <p className="mb-6 text-gray-600 dark:text-gray-400">
          {assignment.title}
        </p>
      )}

      {/* Submission Type Toggle */}
      <div className="flex gap-4 mb-6">
        <button
          type="button"
          onClick={() => setSubmissionType("file")}
          className={`
            flex-1 py-3 px-4 rounded-lg border-2 transition-all duration-200
            ${
              submissionType === "file"
                ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300"
                : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
            }
          `}
        >
          <DocumentArrowUpIcon className="w-6 h-6 mx-auto mb-2" />
          <span className="text-sm font-medium">Upload File</span>
        </button>

        <button
          type="button"
          onClick={() => setSubmissionType("text")}
          className={`
            flex-1 py-3 px-4 rounded-lg border-2 transition-all duration-200
            ${
              submissionType === "text"
                ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300"
                : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
            }
          `}
        >
          <DocumentTextIcon className="w-6 h-6 mx-auto mb-2" />
          <span className="text-sm font-medium">Write Text</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* File Upload Area */}
        {submissionType === "file" && (
          <div>
            {/* Drag & Drop Zone */}
            <div
              ref={fileInputRef}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => document.getElementById("file-upload").click()}
              className={`
                border-2 border-dashed rounded-xl p-8 text-center cursor-pointer
                transition-all duration-200
                ${
                  isDragging
                    ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                    : "border-gray-300 dark:border-gray-600 hover:border-blue-400 dark:hover:border-blue-500"
                }
              `}
            >
              <input
                id="file-upload"
                type="file"
                multiple
                onChange={handleFileSelect}
                className="hidden"
              />

              <CloudArrowUpIcon className="w-12 h-12 mx-auto mb-3 text-gray-400" />
              <p className="mb-1 font-medium text-gray-700 dark:text-gray-300">
                Drag & drop files here or click to browse
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Supported formats: PDF, DOC, DOCX, TXT, JPG, PNG, ZIP (Max 10MB)
              </p>
            </div>

            {/* File List */}
            {files.length > 0 && (
              <div className="mt-4 space-y-3">
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Selected Files ({files.length})
                </h4>

                {files.map((file, index) => {
                  // ✅ Fix: Use stable ID generation during render
                  const fileId = getFileId(file, index);
                  const progress = uploadProgress[fileId] || 0;

                  return (
                    <div
                      key={fileId} // ✅ Use stable key
                      className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50"
                    >
                      <div className="flex items-center flex-1 gap-3">
                        <PaperClipIcon className="w-5 h-5 text-gray-400" />
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            {file.name}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {formatFileSize(file.size)}
                          </p>

                          {/* Progress Bar */}
                          {progress > 0 && progress < 100 && (
                            <div className="mt-2">
                              <div className="w-full h-1 overflow-hidden bg-gray-200 rounded-full dark:bg-gray-600">
                                <div
                                  className="h-full transition-all duration-300 bg-blue-600 rounded-full"
                                  style={{ width: `${progress}%` }}
                                />
                              </div>
                            </div>
                          )}

                          {progress === 100 && (
                            <div className="flex items-center gap-1 mt-1">
                              <CheckCircleIcon className="w-3 h-3 text-green-500" />
                              <span className="text-xs text-green-600 dark:text-green-400">
                                Uploaded
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFile(index)}
                        className="p-1 transition-colors rounded-full hover:bg-gray-200 dark:hover:bg-gray-600"
                      >
                        <XMarkIcon className="w-4 h-4 text-gray-500" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Text Submission Area */}
        {submissionType === "text" && (
          <div>
            <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
              Your Submission
            </label>
            <textarea
              value={textSubmission}
              onChange={(e) => setTextSubmission(e.target.value)}
              rows={8}
              className="w-full px-4 py-3 transition-all duration-200 bg-white border-2 border-gray-300 rounded-lg outline-none dark:bg-gray-800 dark:border-gray-600 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 dark:text-white"
              placeholder="Write your assignment submission here..."
            />
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              {textSubmission.length} characters
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>

          <Button
            type="submit"
            variant="primary"
            icon={DocumentArrowUpIcon}
            disabled={
              submissionType === "file"
                ? files.length === 0
                : !textSubmission.trim()
            }
          >
            Submit Assignment
          </Button>
        </div>
      </form>

      {/* Late Submission Warning */}
      {assignment?.isLate && (
        <div className="p-4 mt-4 border border-yellow-200 rounded-lg bg-yellow-50 dark:bg-yellow-900/20 dark:border-yellow-800">
          <div className="flex items-center gap-2">
            <ExclamationCircleIcon className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
            <p className="text-sm text-yellow-700 dark:text-yellow-300">
              This submission is late. Your instructor may apply a late penalty.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
