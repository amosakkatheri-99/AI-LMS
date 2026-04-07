import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { getCourse, updateCourse } from "../../api/courseApi";
import { useAuth } from "../../hooks/useAuth";
import {
  X,
  Plus,
  Upload,
  Save,
  BookOpen,
  Type,
  FileText,
  Tag,
  Clock,
  Users,
  DollarSign,
  Globe,
  AlertCircle,
  CheckCircle,
  Sparkles,
  ChevronLeft,
  Image as ImageIcon,
  Youtube,
} from "lucide-react";
import { showToast } from "../../utils/toast";

export default function EditCourse() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [imagePreview, setImagePreview] = useState(null);
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [extractingYoutube, setExtractingYoutube] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    shortDescription: "",
    category: "",
    level: "beginner",
    duration: "",
    price: "",
    language: "English",
    thumbnail: null,
    learningObjectives: [""],
    prerequisites: [""],
    tags: [],
    videoSource: "upload",
    youtubePlaylistId: "",
    youtubeVideoIds: [],
    isPublished: false,
  });

  const [tagInput, setTagInput] = useState("");
  const [errors, setErrors] = useState({});

  // Fetch course data on mount
  useEffect(() => {
    const fetchCourse = async () => {
      try {
        setFetchLoading(true);
        const res = await getCourse(id);
        const courseData = res.data;

        // Check if user is authorized to edit
        if (
          user?.role !== "admin" &&
          courseData.instructor?._id !== user?._id
        ) {
          showToast.error("You are not authorized to edit this course");
          navigate("/courses");
          return;
        }

        // Populate form with course data
        setForm({
          title: courseData.title || "",
          description: courseData.description || "",
          shortDescription: courseData.shortDescription || "",
          category: courseData.category || "",
          level: courseData.level || "beginner",
          duration: courseData.duration || "",
          price: courseData.price?.toString() || "",
          language: courseData.language || "English",
          thumbnail: null,
          learningObjectives: courseData.learningObjectives?.length
            ? courseData.learningObjectives
            : [""],
          prerequisites: courseData.prerequisites?.length
            ? courseData.prerequisites
            : [""],
          tags: courseData.tags || [],
          videoSource: courseData.videoSource || "upload",
          youtubePlaylistId: courseData.youtubePlaylistId || "",
          youtubeVideoIds: courseData.youtubeVideoIds || [],
          isPublished: courseData.status === "published",
        });

        // Set image preview if exists
        if (courseData.thumbnail) {
          setImagePreview(courseData.thumbnail);
        }
      } catch (error) {
        console.error("Error fetching course:", error);
        showToast.error("Failed to load course");
        navigate("/courses");
      } finally {
        setFetchLoading(false);
      }
    };

    fetchCourse();
  }, [id, user, navigate]);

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

  const handleArrayChange = (index, field, value) => {
    const newArray = [...form[field]];
    newArray[index] = value;
    setForm({ ...form, [field]: newArray });
  };

  const addArrayField = (field) => {
    setForm({ ...form, [field]: [...form[field], ""] });
  };

  const removeArrayField = (field, index) => {
    const newArray = form[field].filter((_, i) => i !== index);
    setForm({ ...form, [field]: newArray });
  };

  const addTag = () => {
    if (tagInput.trim() && !form.tags.includes(tagInput.trim())) {
      setForm({ ...form, tags: [...form.tags, tagInput.trim()] });
      setTagInput("");
    }
  };

  const removeTag = (tagToRemove) => {
    setForm({ ...form, tags: form.tags.filter((tag) => tag !== tagToRemove) });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        showToast.error("Image size should be less than 5MB");
        return;
      }

      // Check file type
      if (!file.type.startsWith("image/")) {
        showToast.error("Please upload an image file");
        return;
      }

      setForm({ ...form, thumbnail: file });

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!form.title.trim()) newErrors.title = "Title is required";
    else if (form.title.length < 5)
      newErrors.title = "Title must be at least 5 characters";

    if (!form.description.trim())
      newErrors.description = "Description is required";
    else if (form.description.length < 20)
      newErrors.description = "Description must be at least 20 characters";

    if (!form.category) newErrors.category = "Category is required";
    if (!form.duration) newErrors.duration = "Duration is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      showToast.error("Please fill in all required fields");
      return;
    }

    setLoading(true);

    try {
      // Create FormData for file upload
      const formData = new FormData();

      // Add basic fields
      formData.append("title", form.title);
      formData.append("description", form.description);
      formData.append("shortDescription", form.shortDescription || "");
      formData.append("category", form.category);
      formData.append("level", form.level);
      formData.append("duration", form.duration);
      formData.append("price", form.price.toString());
      formData.append("language", form.language);
      formData.append("videoSource", form.videoSource || "upload");
      formData.append("isPublished", form.isPublished ? "true" : "false");

      // Add YouTube fields
      if (form.videoSource === "youtube") {
        if (form.youtubePlaylistId) {
          formData.append("youtubePlaylistId", form.youtubePlaylistId);
        }
        if (form.youtubeVideoIds && form.youtubeVideoIds.length > 0) {
          formData.append(
            "youtubeVideoIds",
            JSON.stringify(form.youtubeVideoIds)
          );
        }
      }

      // Handle array fields
      const learningObjectives = form.learningObjectives.filter(
        (obj) => obj.trim() !== ""
      );
      const prerequisites = form.prerequisites.filter(
        (pre) => pre.trim() !== ""
      );
      const tags = form.tags;

      formData.append("learningObjectives", JSON.stringify(learningObjectives));
      formData.append("prerequisites", JSON.stringify(prerequisites));
      formData.append("tags", JSON.stringify(tags));

      // Add thumbnail if changed
      if (form.thumbnail) {
        formData.append("thumbnail", form.thumbnail);
      }

      await updateCourse(id, formData);
      showToast.success("Course updated successfully! 🎉");
      navigate(`/courses/${id}`);
    } catch (error) {
      console.error("Error updating course:", error);
      showToast.error(
        error.response?.data?.message || "Failed to update course"
      );
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-16 h-16 border-4 border-blue-600 rounded-full border-t-transparent animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-4xl px-4 py-8 mx-auto sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center mb-8 space-x-4">
          <Link
            to={`/courses/${id}`}
            className="p-2 transition-colors rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700"
          >
            <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
              Edit Course
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Update your course information
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="p-6 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 rounded-xl">
            <h2 className="flex items-center mb-6 text-xl font-bold text-gray-800 dark:text-white">
              <BookOpen className="w-5 h-5 mr-2 text-blue-600" />
              Basic Information
            </h2>

            <div className="space-y-4">
              {/* Title */}
              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Course Title <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Type className="absolute w-5 h-5 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
                  <input
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white ${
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

              {/* Short Description */}
              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Short Description
                </label>
                <input
                  name="shortDescription"
                  value={form.shortDescription}
                  onChange={handleChange}
                  maxLength="200"
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                />
              </div>

              {/* Full Description */}
              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Full Description <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <FileText className="absolute w-5 h-5 text-gray-400 left-3 top-3" />
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows="4"
                    className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white ${
                      errors.description
                        ? "border-red-500"
                        : "border-gray-200 dark:border-gray-600"
                    }`}
                  />
                </div>
                {errors.description && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.description}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Course Details */}
          <div className="p-6 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 rounded-xl">
            <h2 className="flex items-center mb-6 text-xl font-bold text-gray-800 dark:text-white">
              <FileText className="w-5 h-5 mr-2 text-green-600" />
              Course Details
            </h2>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Category <span className="text-red-500">*</span>
                </label>
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white ${
                    errors.category
                      ? "border-red-500"
                      : "border-gray-200 dark:border-gray-600"
                  }`}
                >
                  <option value="">Select Category</option>
                  <option value="technology">Technology</option>
                  <option value="design">Design</option>
                  <option value="business">Business</option>
                  <option value="marketing">Marketing</option>
                  <option value="data-science">Data Science</option>
                  <option value="ai-ml">AI & Machine Learning</option>
                </select>
                {errors.category && (
                  <p className="mt-1 text-sm text-red-600">{errors.category}</p>
                )}
              </div>

              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Level
                </label>
                <select
                  name="level"
                  value={form.level}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>

              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Duration <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Clock className="absolute w-5 h-5 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
                  <input
                    name="duration"
                    value={form.duration}
                    onChange={handleChange}
                    className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white ${
                      errors.duration
                        ? "border-red-500"
                        : "border-gray-200 dark:border-gray-600"
                    }`}
                  />
                </div>
                {errors.duration && (
                  <p className="mt-1 text-sm text-red-600">{errors.duration}</p>
                )}
              </div>

              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Price ($)
                </label>
                <div className="relative">
                  <DollarSign className="absolute w-5 h-5 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
                  <input
                    name="price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={handleChange}
                    className="w-full py-2 pl-10 pr-4 border border-gray-200 rounded-lg dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Language
                </label>
                <div className="relative">
                  <Globe className="absolute w-5 h-5 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
                  <select
                    name="language"
                    value={form.language}
                    onChange={handleChange}
                    className="w-full py-2 pl-10 pr-4 border border-gray-200 rounded-lg dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  >
                    <option value="English">English</option>
                    <option value="Spanish">Spanish</option>
                    <option value="French">French</option>
                    <option value="German">German</option>
                    <option value="Chinese">Chinese</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Learning Objectives */}
          <div className="p-6 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 rounded-xl">
            <h2 className="flex items-center mb-6 text-xl font-bold text-gray-800 dark:text-white">
              <Users className="w-5 h-5 mr-2 text-purple-600" />
              Learning Objectives
            </h2>

            <div className="space-y-3">
              {form.learningObjectives.map((objective, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <input
                    value={objective}
                    onChange={(e) =>
                      handleArrayChange(
                        index,
                        "learningObjectives",
                        e.target.value
                      )
                    }
                    placeholder={`What students will learn ${index + 1}`}
                    className="flex-1 px-4 py-2 border border-gray-200 rounded-lg dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  />
                  {index > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        removeArrayField("learningObjectives", index)
                      }
                      className="p-2 text-red-500 transition-colors rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={() => addArrayField("learningObjectives")}
                className="flex items-center space-x-2 text-blue-600 transition-colors hover:text-blue-700"
              >
                <Plus className="w-4 h-4" />
                <span>Add Learning Objective</span>
              </button>
            </div>
          </div>

          {/* Prerequisites */}
          <div className="p-6 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 rounded-xl">
            <h2 className="flex items-center mb-6 text-xl font-bold text-gray-800 dark:text-white">
              <FileText className="w-5 h-5 mr-2 text-orange-600" />
              Prerequisites
            </h2>

            <div className="space-y-3">
              {form.prerequisites.map((prerequisite, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <input
                    value={prerequisite}
                    onChange={(e) =>
                      handleArrayChange(index, "prerequisites", e.target.value)
                    }
                    placeholder={`Prerequisite ${index + 1}`}
                    className="flex-1 px-4 py-2 border border-gray-200 rounded-lg dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  />
                  {index > 0 && (
                    <button
                      type="button"
                      onClick={() => removeArrayField("prerequisites", index)}
                      className="p-2 text-red-500 transition-colors rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={() => addArrayField("prerequisites")}
                className="flex items-center space-x-2 text-blue-600 transition-colors hover:text-blue-700"
              >
                <Plus className="w-4 h-4" />
                <span>Add Prerequisite</span>
              </button>
            </div>
          </div>

          {/* Tags */}
          <div className="p-6 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 rounded-xl">
            <h2 className="flex items-center mb-6 text-xl font-bold text-gray-800 dark:text-white">
              <Tag className="w-5 h-5 mr-2 text-pink-600" />
              Tags
            </h2>

            <div className="flex flex-wrap gap-2 mb-3">
              {form.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center px-3 py-1 space-x-1 text-sm text-blue-700 bg-blue-100 rounded-full dark:bg-blue-900/30 dark:text-blue-300"
                >
                  <span>{tag}</span>
                  <button
                    type="button"
                    onClick={() => removeTag(tag)}
                    className="transition-colors hover:text-blue-900 dark:hover:text-blue-100"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>

            <div className="flex space-x-2">
              <input
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyPress={(e) =>
                  e.key === "Enter" && (e.preventDefault(), addTag())
                }
                placeholder="Add tags and press Enter"
                className="flex-1 px-4 py-2 border border-gray-200 rounded-lg dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              />
              <button
                type="button"
                onClick={addTag}
                className="px-4 py-2 text-gray-700 transition-colors bg-gray-100 rounded-lg dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
              >
                Add
              </button>
            </div>
          </div>

          {/* YouTube Integration */}
          <div className="p-6 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 rounded-xl">
            <h2 className="flex items-center mb-6 text-xl font-bold text-gray-800 dark:text-white">
              <Youtube className="w-5 h-5 mr-2 text-red-600" />
              YouTube Integration
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Video Source
                </label>
                <select
                  name="videoSource"
                  value={form.videoSource}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="upload">Upload Videos</option>
                  <option value="youtube">YouTube Videos</option>
                </select>
              </div>

              {form.videoSource === "youtube" && (
                <>
                  <div>
                    <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                      YouTube Playlist ID
                    </label>
                    <input
                      type="text"
                      name="youtubePlaylistId"
                      value={form.youtubePlaylistId}
                      onChange={handleChange}
                      placeholder="e.g., PLillGF-RfqbYeckUaD1z6nviTp31GLZ8D"
                      className="w-full px-4 py-2 border border-gray-200 rounded-lg dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    />
                  </div>
                  <p className="text-xs text-gray-500">
                    Or add individual video IDs below (comma-separated)
                  </p>
                  <div>
                    <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                      YouTube Video IDs
                    </label>
                    <input
                      type="text"
                      value={form.youtubeVideoIds.join(", ")}
                      onChange={(e) => {
                        const ids = e.target.value
                          .split(",")
                          .map((id) => id.trim())
                          .filter(Boolean);
                        setForm({ ...form, youtubeVideoIds: ids });
                      }}
                      placeholder="dQw4w9WgXcQ, pJ9hN0l_0vY, gDnW7L5LQwE"
                      className="w-full px-4 py-2 border border-gray-200 rounded-lg dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    />
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Thumbnail */}
          <div className="p-6 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 rounded-xl">
            <h2 className="flex items-center mb-6 text-xl font-bold text-gray-800 dark:text-white">
              <ImageIcon className="w-5 h-5 mr-2 text-indigo-600" />
              Course Thumbnail
            </h2>

            <div
              className={`relative p-8 text-center border-2 border-dashed rounded-lg transition-colors ${
                imagePreview
                  ? "border-green-500 bg-green-50 dark:bg-green-900/20"
                  : "border-gray-300 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-500"
              }`}
            >
              {imagePreview ? (
                <div className="relative">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="mx-auto rounded-lg shadow-lg max-h-48"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setImagePreview(null);
                      setForm({ ...form, thumbnail: null });
                    }}
                    className="absolute p-1 text-white transition-colors bg-red-600 rounded-full top-2 right-2 hover:bg-red-700"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <>
                  <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                  <p className="mb-2 text-gray-600 dark:text-gray-400">
                    Click to upload new thumbnail
                  </p>
                  <p className="text-sm text-gray-400">
                    PNG, JPG, GIF up to 5MB
                  </p>
                </>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </div>
          </div>

          {/* Publish Settings */}
          <div className="p-6 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 rounded-xl">
            <h2 className="flex items-center mb-6 text-xl font-bold text-gray-800 dark:text-white">
              <Sparkles className="w-5 h-5 mr-2 text-yellow-600" />
              Publish Settings
            </h2>

            <label className="flex items-center p-4 space-x-3 transition-colors rounded-lg cursor-pointer bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700">
              <input
                type="checkbox"
                name="isPublished"
                checked={form.isPublished}
                onChange={handleChange}
                className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
              />
              <div>
                <p className="font-medium text-gray-800 dark:text-white">
                  Publish course
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Make this course available to students
                </p>
              </div>
            </label>
          </div>

          {/* Submit Buttons */}
          <div className="flex justify-end space-x-4">
            <Link
              to={`/courses/${id}`}
              className="px-6 py-2 transition-colors border border-gray-200 rounded-lg dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center px-6 py-2 space-x-2 text-white transition-all duration-300 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:shadow-lg disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white rounded-full border-t-transparent animate-spin"></div>
                  <span>Updating...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Update Course</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
