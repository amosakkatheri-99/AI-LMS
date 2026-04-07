import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { createAssignment } from "../../api/assignmentApi";
import { getCourses } from "../../api/courseApi";
import { useAuth } from "../../hooks/useAuth";
import {
  FileText,
  Type,
  Calendar,
  Clock,
  Award,
  Users,
  BookOpen,
  Upload,
  X,
  Plus,
  Save,
  ChevronLeft,
  AlertCircle,
  CheckCircle,
  Paperclip,
} from "lucide-react";
import { showToast } from "../../utils/toast";

export default function CreateAssignment() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    title: "",
    description: "",
    instructions: "",
    course: "",
    dueDate: "",
    points: 100,
    submissionType: "file",
    allowedFileTypes: [],
    maxFileSize: 10,
    attachments: [],
    isPublished: true,
  });

  const [attachments, setAttachments] = useState([]);
  const [fileTypes, setFileTypes] = useState([]);
  const [fileTypeInput, setFileTypeInput] = useState("");

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const res = await getCourses();
      // Filter courses where user is instructor or admin
      const userCourses = res.data.filter(
        (course) =>
          user?.role === "admin" || course.instructor?._id === user?._id
      );
      setCourses(userCourses);
    } catch (error) {
      console.error("Error fetching courses:", error);
      showToast.error("Failed to load courses");
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!form.title.trim()) {
      newErrors.title = "Title is required";
    } else if (form.title.length < 5) {
      newErrors.title = "Title must be at least 5 characters";
    }

    if (!form.description.trim()) {
      newErrors.description = "Description is required";
    } else if (form.description.length < 10) {
      newErrors.description = "Description must be at least 10 characters";
    }

    if (!form.course) {
      newErrors.course = "Please select a course";
    }

    if (!form.dueDate) {
      newErrors.dueDate = "Due date is required";
    } else {
      const dueDate = new Date(form.dueDate);
      const now = new Date();
      if (dueDate < now) {
        newErrors.dueDate = "Due date must be in the future";
      }
    }

    if (form.points < 0) {
      newErrors.points = "Points cannot be negative";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({
      ...form,
      [name]: type === "checkbox" ? checked : value,
    });

    // Clear error for this field
    if (errors[name]) {
      setErrors({ ...errors, [name]: null });
    }
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    const newAttachments = files.map((file) => ({
      file,
      name: file.name,
      size: file.size,
      type: file.type,
      preview: file.type.startsWith("image/")
        ? URL.createObjectURL(file)
        : null,
    }));
    setAttachments([...attachments, ...newAttachments]);
  };

  const removeAttachment = (index) => {
    setAttachments(attachments.filter((_, i) => i !== index));
  };

  const addFileType = () => {
    if (fileTypeInput.trim() && !fileTypes.includes(fileTypeInput.trim())) {
      setFileTypes([...fileTypes, fileTypeInput.trim()]);
      setFileTypeInput("");
    }
  };

  const removeFileType = (typeToRemove) => {
    setFileTypes(fileTypes.filter((type) => type !== typeToRemove));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      showToast.error("Please fix the errors in the form");
      return;
    }

    setSubmitting(true);

    try {
      const formData = new FormData();

      // Append all form fields
      Object.keys(form).forEach((key) => {
        if (key === "attachments") {
          attachments.forEach((attachment, index) => {
            formData.append(`attachment-${index}`, attachment.file);
          });
        } else if (key === "allowedFileTypes") {
          formData.append("allowedFileTypes", JSON.stringify(fileTypes));
        } else {
          formData.append(key, form[key]);
        }
      });

      await createAssignment(formData);
      showToast.success("Assignment created successfully! 🎉");
      navigate("/assignments");
    } catch (error) {
      console.error("Error creating assignment:", error);
      showToast.error(
        error.response?.data?.message || "Failed to create assignment"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen transition-colors duration-300 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-4xl px-4 py-8 mx-auto sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center mb-8 space-x-4">
          <Link
            to="/assignments"
            className="p-2 transition-colors rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700"
          >
            <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
          </Link>
          <div>
            <h1 className="mb-2 text-3xl font-bold text-gray-800 dark:text-white">
              Create Assignment
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Create a new assignment for your students
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="p-6 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 rounded-xl">
            <h2 className="flex items-center mb-6 text-xl font-bold text-gray-800 dark:text-white">
              <FileText className="w-5 h-5 mr-2 text-blue-600" />
              Basic Information
            </h2>

            <div className="space-y-4">
              {/* Title */}
              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Assignment Title <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Type className="absolute w-5 h-5 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
                  <input
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="e.g., Final Project - React Application"
                    className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors dark:bg-gray-700 dark:text-white ${
                      errors.title
                        ? "border-red-500"
                        : "border-gray-200 dark:border-gray-600"
                    }`}
                  />
                </div>
                {errors.title && (
                  <p className="mt-1 text-sm text-red-600">{errors.title}</p>
                )}
              </div>

              {/* Description */}
              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows="4"
                  placeholder="Describe the assignment requirements..."
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors dark:bg-gray-700 dark:text-white ${
                    errors.description
                      ? "border-red-500"
                      : "border-gray-200 dark:border-gray-600"
                  }`}
                />
                {errors.description && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.description}
                  </p>
                )}
              </div>

              {/* Instructions */}
              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Additional Instructions
                </label>
                <textarea
                  name="instructions"
                  value={form.instructions}
                  onChange={handleChange}
                  rows="3"
                  placeholder="Provide any additional instructions or guidelines..."
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* Course and Due Date */}
          <div className="p-6 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 rounded-xl">
            <h2 className="flex items-center mb-6 text-xl font-bold text-gray-800 dark:text-white">
              <BookOpen className="w-5 h-5 mr-2 text-green-600" />
              Course & Schedule
            </h2>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {/* Course Selection */}
              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Course <span className="text-red-500">*</span>
                </label>
                <select
                  name="course"
                  value={form.course}
                  onChange={handleChange}
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white ${
                    errors.course
                      ? "border-red-500"
                      : "border-gray-200 dark:border-gray-600"
                  }`}
                >
                  <option value="">Select a course</option>
                  {courses.map((course) => (
                    <option key={course._id} value={course._id}>
                      {course.title}
                    </option>
                  ))}
                </select>
                {errors.course && (
                  <p className="mt-1 text-sm text-red-600">{errors.course}</p>
                )}
              </div>

              {/* Due Date */}
              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Due Date <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Calendar className="absolute w-5 h-5 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
                  <input
                    type="datetime-local"
                    name="dueDate"
                    value={form.dueDate}
                    onChange={handleChange}
                    className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white ${
                      errors.dueDate
                        ? "border-red-500"
                        : "border-gray-200 dark:border-gray-600"
                    }`}
                  />
                </div>
                {errors.dueDate && (
                  <p className="mt-1 text-sm text-red-600">{errors.dueDate}</p>
                )}
              </div>

              {/* Points */}
              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Total Points
                </label>
                <div className="relative">
                  <Award className="absolute w-5 h-5 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
                  <input
                    type="number"
                    name="points"
                    value={form.points}
                    onChange={handleChange}
                    min="0"
                    max="1000"
                    className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white ${
                      errors.points
                        ? "border-red-500"
                        : "border-gray-200 dark:border-gray-600"
                    }`}
                  />
                </div>
                {errors.points && (
                  <p className="mt-1 text-sm text-red-600">{errors.points}</p>
                )}
              </div>
            </div>
          </div>

          {/* Submission Settings */}
          <div className="p-6 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 rounded-xl">
            <h2 className="flex items-center mb-6 text-xl font-bold text-gray-800 dark:text-white">
              <Upload className="w-5 h-5 mr-2 text-purple-600" />
              Submission Settings
            </h2>

            <div className="space-y-4">
              {/* Submission Type */}
              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Submission Type
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {["file", "text", "both"].map((type) => (
                    <label
                      key={type}
                      className={`
                        flex items-center justify-center p-3 border-2 rounded-lg cursor-pointer transition-all
                        ${
                          form.submissionType === type
                            ? "border-blue-600 bg-blue-50 dark:bg-blue-900/20"
                            : "border-gray-200 dark:border-gray-700 hover:border-gray-300"
                        }
                      `}
                    >
                      <input
                        type="radio"
                        name="submissionType"
                        value={type}
                        checked={form.submissionType === type}
                        onChange={handleChange}
                        className="sr-only"
                      />
                      <span className="text-sm capitalize">{type}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Allowed File Types */}
              {form.submissionType !== "text" && (
                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                    Allowed File Types
                  </label>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {fileTypes.map((type) => (
                      <span
                        key={type}
                        className="inline-flex items-center px-3 py-1 space-x-1 text-sm text-blue-700 bg-blue-100 rounded-full dark:bg-blue-900/30 dark:text-blue-300"
                      >
                        <span>{type}</span>
                        <button
                          type="button"
                          onClick={() => removeFileType(type)}
                          className="hover:text-blue-900 dark:hover:text-blue-100"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={fileTypeInput}
                      onChange={(e) => setFileTypeInput(e.target.value)}
                      onKeyPress={(e) =>
                        e.key === "Enter" && (e.preventDefault(), addFileType())
                      }
                      placeholder="e.g., .pdf, .doc, .zip"
                      className="flex-1 px-4 py-2 border border-gray-200 rounded-lg dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={addFileType}
                      className="px-4 py-2 text-gray-700 transition-colors bg-gray-100 rounded-lg dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                    >
                      Add
                    </button>
                  </div>
                </div>
              )}

              {/* Max File Size */}
              {form.submissionType !== "text" && (
                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                    Maximum File Size (MB)
                  </label>
                  <input
                    type="number"
                    name="maxFileSize"
                    value={form.maxFileSize}
                    onChange={handleChange}
                    min="1"
                    max="100"
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Attachments */}
          <div className="p-6 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 rounded-xl">
            <h2 className="flex items-center mb-6 text-xl font-bold text-gray-800 dark:text-white">
              <Paperclip className="w-5 h-5 mr-2 text-orange-600" />
              Attachments
            </h2>

            <div className="space-y-4">
              {/* File Upload */}
              <div className="relative p-8 text-center transition-colors border-2 border-gray-300 border-dashed rounded-lg dark:border-gray-700 hover:border-blue-500">
                <input
                  type="file"
                  multiple
                  onChange={handleFileUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Drag and drop files here or click to upload
                </p>
                <p className="mt-1 text-xs text-gray-400">
                  PDF, DOC, DOCX, ZIP up to 50MB
                </p>
              </div>

              {/* File List */}
              {attachments.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Uploaded Files ({attachments.length})
                  </h3>
                  {attachments.map((file, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50"
                    >
                      <div className="flex items-center space-x-3">
                        {file.preview ? (
                          <img
                            src={file.preview}
                            alt={file.name}
                            className="object-cover w-10 h-10 rounded"
                          />
                        ) : (
                          <FileText className="w-5 h-5 text-gray-400" />
                        )}
                        <div>
                          <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            {file.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {(file.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeAttachment(index)}
                        className="p-1 text-red-500 transition-colors rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Publish Options */}
          <div className="p-6 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 rounded-xl">
            <div className="flex items-center space-x-3">
              <input
                type="checkbox"
                name="isPublished"
                checked={form.isPublished}
                onChange={handleChange}
                className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
              />
              <div>
                <p className="font-medium text-gray-800 dark:text-white">
                  Publish immediately
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Students will be able to see this assignment right away
                </p>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-4">
            <Link
              to="/assignments"
              className="px-6 py-2 transition-colors border border-gray-200 rounded-lg dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center px-6 py-2 space-x-2 text-white transition-all duration-300 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white rounded-full border-t-transparent animate-spin"></div>
                  <span>Creating...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Create Assignment</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
