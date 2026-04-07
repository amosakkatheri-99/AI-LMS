import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  createCourse,
  extractYoutubeIds as extractYoutubeIdsApi,
} from "../../api/courseApi";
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
  Play,
  Link as LinkIcon,
} from "lucide-react";
import { showToast } from "../../utils/toast";

export default function CreateCourse() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [imagePreview, setImagePreview] = useState(null);
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [extractingYoutube, setExtractingYoutube] = useState(false);
  const [extractedVideos, setExtractedVideos] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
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

  const validateStep = (step) => {
    const newErrors = {};

    if (step === 1) {
      if (!form.title.trim()) newErrors.title = "Title is required";
      else if (form.title.length < 5)
        newErrors.title = "Title must be at least 5 characters";

      if (!form.description.trim())
        newErrors.description = "Description is required";
      else if (form.description.length < 20)
        newErrors.description = "Description must be at least 20 characters";
    }

    if (step === 2) {
      if (!form.category) newErrors.category = "Category is required";
      if (!form.duration) newErrors.duration = "Duration is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(currentStep + 1);
      window.scrollTo(0, 0);
    }
  };

  const handleBack = () => {
    setCurrentStep(currentStep - 1);
    window.scrollTo(0, 0);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    console.log("Field changed:", name, "Value:", value, "Type:", type);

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
      if (file.size > 5 * 1024 * 1024) {
        showToast.error("Image size should be less than 5MB");
        return;
      }

      if (!file.type.startsWith("image/")) {
        showToast.error("Please upload an image file");
        return;
      }

      setForm({ ...form, thumbnail: file });

      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const extractYoutubeIds = async () => {
    if (!youtubeUrl.trim()) {
      showToast.error("Please enter a YouTube URL");
      return;
    }

    try {
      setExtractingYoutube(true);
      console.log("Extracting YouTube ID from URL:", youtubeUrl);

      // FIXED: Pass URL directly as string parameter
      const res = await extractYoutubeIdsApi(youtubeUrl);
      console.log("Extraction response:", res);

      if (res && res.data) {
        // Handle playlist
        if (res.data.playlistId) {
          console.log("Found playlist ID:", res.data.playlistId);
          setForm((prev) => ({
            ...prev,
            youtubePlaylistId: res.data.playlistId,
            youtubeVideoIds: [], // Clear individual videos
            videoSource: "youtube",
          }));
          setExtractedVideos([]);
          showToast.success("Playlist ID extracted successfully!");
        }
        // Handle individual videos
        else if (res.data.videoIds && res.data.videoIds.length > 0) {
          console.log("Found videos:", res.data.videoIds);
          setForm((prev) => ({
            ...prev,
            youtubeVideoIds: res.data.videoIds,
            youtubePlaylistId: "", // Clear playlist
            videoSource: "youtube",
          }));
          setExtractedVideos(
            res.data.videoIds.map((id) => ({
              id,
              thumbnail: `https://img.youtube.com/vi/${id}/default.jpg`,
            }))
          );
          showToast.success(
            `${res.data.videoIds.length} video(s) extracted successfully!`
          );
        } else {
          showToast.error("No valid YouTube video found in the URL");
        }
      } else {
        showToast.error("Invalid response from server");
      }
    } catch (error) {
      console.error("Error extracting YouTube IDs:", error);
      showToast.error(error.message || "Failed to extract YouTube IDs");
    } finally {
      setExtractingYoutube(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting) {
      console.log("Submission already in progress");
      return;
    }

    if (!validateStep(1) || !validateStep(2)) {
      setCurrentStep(1);
      showToast.error("Please fill in all required fields");
      return;
    }

    setIsSubmitting(true);

    try {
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

      // Handle YouTube fields properly
      if (form.videoSource === "youtube") {
        console.log("Processing YouTube data...");

        // Handle playlist
        if (form.youtubePlaylistId && form.youtubePlaylistId.trim()) {
          formData.append("youtubePlaylistId", form.youtubePlaylistId.trim());
          console.log("Added playlist ID:", form.youtubePlaylistId);
        }

        // Handle individual videos
        if (form.youtubeVideoIds && form.youtubeVideoIds.length > 0) {
          const videoIdsJson = JSON.stringify(form.youtubeVideoIds);
          formData.append("youtubeVideoIds", videoIdsJson);
          console.log("Added video IDs:", form.youtubeVideoIds);
        }

        // Validate YouTube data
        if (
          !form.youtubePlaylistId &&
          (!form.youtubeVideoIds || form.youtubeVideoIds.length === 0)
        ) {
          showToast.error(
            "Please add YouTube videos or playlist before submitting"
          );
          setIsSubmitting(false);
          return;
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

      // Add thumbnail if exists
      if (form.thumbnail) {
        formData.append("thumbnail", form.thumbnail);
      }

      // Log FormData contents for debugging
      console.log("=== Submitting FormData ===");
      for (let pair of formData.entries()) {
        console.log(pair[0] + ": " + pair[1]);
      }

      await createCourse(formData);
      showToast.success("Course created successfully! 🎉");
      navigate("/courses");
    } catch (error) {
      console.error("Error creating course:", error);

      if (error.response?.status === 409) {
        showToast.error(
          `A course with the title "${form.title}" already exists. Please use a different title.`
        );
      } else if (error.response?.data?.message) {
        showToast.error(error.response.data.message);
      } else {
        showToast.error("Failed to create course. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const steps = [
    { number: 1, title: "Basic Information", icon: BookOpen },
    { number: 2, title: "Course Details", icon: FileText },
    { number: 3, title: "Learning Content", icon: Users },
    { number: 4, title: "Publish", icon: Sparkles },
  ];

  return (
    <div className="min-h-screen transition-colors duration-300 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-4xl px-4 py-8 mx-auto sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center mb-4 space-x-4">
            <button
              onClick={() => navigate("/courses")}
              className="p-2 transition-colors rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700"
            >
              <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            </button>
            <div>
              <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
                Create New Course
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Fill in the details to create your course
              </p>
            </div>
          </div>

          {/* Progress Steps */}
          <div className="flex items-center justify-between">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = currentStep === step.number;
              const isCompleted = currentStep > step.number;

              return (
                <div key={step.number} className="relative flex-1">
                  {index < steps.length - 1 && (
                    <div
                      className={`absolute top-5 left-1/2 w-full h-0.5 ${
                        isCompleted
                          ? "bg-blue-600"
                          : "bg-gray-300 dark:bg-gray-700"
                      }`}
                    />
                  )}
                  <div className="relative flex flex-col items-center">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        isActive
                          ? "bg-blue-600 text-white ring-4 ring-blue-100 dark:ring-blue-900"
                          : isCompleted
                          ? "bg-green-600 text-white"
                          : "bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400"
                      } transition-all duration-300`}
                    >
                      {isCompleted ? (
                        <CheckCircle className="w-5 h-5" />
                      ) : (
                        <Icon className="w-5 h-5" />
                      )}
                    </div>
                    <span
                      className={`mt-2 text-sm font-medium ${
                        isActive
                          ? "text-blue-600"
                          : isCompleted
                          ? "text-green-600"
                          : "text-gray-500 dark:text-gray-400"
                      }`}
                    >
                      {step.title}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Step 1: Basic Information */}
          {currentStep === 1 && (
            <div className="p-6 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 rounded-xl animate-fadeIn">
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
                      placeholder="e.g., Introduction to Web Development"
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

                {/* Short Description */}
                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                    Short Description
                  </label>
                  <input
                    name="shortDescription"
                    value={form.shortDescription}
                    onChange={handleChange}
                    placeholder="Brief overview (max 200 characters)"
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
                      placeholder="Describe what students will learn in this course..."
                      rows="4"
                      className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors dark:bg-gray-700 dark:text-white ${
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

              <div className="flex justify-end mt-6">
                <button
                  type="button"
                  onClick={handleNext}
                  className="px-6 py-2 text-white transition-colors bg-blue-600 rounded-lg hover:bg-blue-700"
                >
                  Next Step
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Course Details */}
          {currentStep === 2 && (
            <div className="p-6 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 rounded-xl animate-fadeIn">
              <h2 className="flex items-center mb-6 text-xl font-bold text-gray-800 dark:text-white">
                <FileText className="w-5 h-5 mr-2 text-green-600" />
                Course Details
              </h2>

              <div className="space-y-4">
                {/* Category and Level */}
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
                      <p className="mt-1 text-sm text-red-600">
                        {errors.category}
                      </p>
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
                      <option value="all-levels">All Levels</option>
                    </select>
                  </div>
                </div>

                {/* Duration and Price */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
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
                        placeholder="e.g., 8 weeks, 3 months"
                        className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white ${
                          errors.duration
                            ? "border-red-500"
                            : "border-gray-200 dark:border-gray-600"
                        }`}
                      />
                    </div>
                    {errors.duration && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.duration}
                      </p>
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
                        placeholder="0 for free"
                        className="w-full py-2 pl-10 pr-4 border border-gray-200 rounded-lg dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                      />
                    </div>
                  </div>
                </div>

                {/* Language */}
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
                      <option value="Japanese">Japanese</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex justify-between mt-6">
                <button
                  type="button"
                  onClick={handleBack}
                  className="px-6 py-2 transition-colors border border-gray-200 rounded-lg dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="px-6 py-2 text-white transition-colors bg-blue-600 rounded-lg hover:bg-blue-700"
                >
                  Next Step
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Learning Content */}
          {currentStep === 3 && (
            <div className="space-y-6">
              {/* Learning Objectives */}
              <div className="p-6 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 rounded-xl animate-fadeIn">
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
              <div className="p-6 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 rounded-xl animate-fadeIn">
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
                          handleArrayChange(
                            index,
                            "prerequisites",
                            e.target.value
                          )
                        }
                        placeholder={`Prerequisite ${index + 1}`}
                        className="flex-1 px-4 py-2 border border-gray-200 rounded-lg dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                      />
                      {index > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            removeArrayField("prerequisites", index)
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
                    onClick={() => addArrayField("prerequisites")}
                    className="flex items-center space-x-2 text-blue-600 transition-colors hover:text-blue-700"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Prerequisite</span>
                  </button>
                </div>
              </div>

              {/* Tags */}
              <div className="p-6 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 rounded-xl animate-fadeIn">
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

              <div className="flex justify-between">
                <button
                  type="button"
                  onClick={handleBack}
                  className="px-6 py-2 transition-colors border border-gray-200 rounded-lg dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="px-6 py-2 text-white transition-colors bg-blue-600 rounded-lg hover:bg-blue-700"
                >
                  Next Step
                </button>
              </div>
            </div>
          )}

          {/* Step 4: Publish */}
          {currentStep === 4 && (
            <div className="space-y-6">
              {/* YouTube Integration Section */}
              <div className="p-6 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 rounded-xl animate-fadeIn">
                <h2 className="flex items-center mb-6 text-xl font-bold text-gray-800 dark:text-white">
                  <Youtube className="w-5 h-5 mr-2 text-red-600" />
                  YouTube Integration
                </h2>

                <div className="space-y-4">
                  {/* Video Source Selection */}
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

                    {/* 🔹 ADD THIS DEBUG TEXT */}
                    <p className="mt-1 text-xs text-gray-500">
                      Current selection: <strong>{form.videoSource}</strong>
                      {form.videoSource === "youtube" &&
                        " ✓ YouTube section will appear below"}
                    </p>
                  </div>

                  {/* 🔹 FIXED: YouTube Section with better visibility */}
                  {form.videoSource === "youtube" && (
                    <div className="p-4 border-2 border-blue-200 rounded-lg bg-blue-50 dark:bg-blue-900/20 dark:border-blue-800">
                      <p className="mb-3 text-sm font-medium text-blue-700 dark:text-blue-300">
                        YouTube Configuration Active
                      </p>

                      {/* YouTube URL Input */}
                      <div>
                        <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                          YouTube Video/Playlist URL
                        </label>
                        <div className="flex space-x-2">
                          <div className="relative flex-1">
                            <LinkIcon className="absolute w-5 h-5 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
                            <input
                              type="text"
                              value={youtubeUrl}
                              onChange={(e) => setYoutubeUrl(e.target.value)}
                              placeholder="https://youtube.com/watch?v=... or playlist?list=..."
                              className="w-full py-2 pl-10 pr-4 border border-gray-200 rounded-lg dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={extractYoutubeIds}
                            disabled={extractingYoutube}
                            className="flex items-center px-4 py-2 space-x-2 text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50"
                          >
                            {extractingYoutube ? (
                              <>
                                <div className="w-4 h-4 border-2 border-white rounded-full border-t-transparent animate-spin"></div>
                                <span>Extracting...</span>
                              </>
                            ) : (
                              <>
                                <Play className="w-4 h-4" />
                                <span>Extract</span>
                              </>
                            )}
                          </button>
                        </div>
                        <p className="mt-1 text-xs text-gray-500">
                          Paste a YouTube video URL or playlist URL
                        </p>
                      </div>

                      {/* Preview extracted videos */}
                      {extractedVideos.length > 0 && (
                        <div className="p-4 mt-4 border border-gray-200 rounded-lg dark:border-gray-700">
                          <h3 className="mb-2 font-medium text-gray-800 dark:text-white">
                            ✅ Found {extractedVideos.length} video(s)
                          </h3>
                          <div className="grid grid-cols-3 gap-2">
                            {extractedVideos.map((video, index) => (
                              <div key={index} className="relative">
                                <img
                                  src={video.thumbnail}
                                  alt={`Video ${index + 1}`}
                                  className="rounded-lg"
                                />
                                <span className="absolute px-1 text-xs text-white rounded bg-black/50 bottom-1 right-1">
                                  {index + 1}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Display Playlist ID if set */}
                      {form.youtubePlaylistId && (
                        <div className="p-3 mt-4 rounded-lg bg-green-50 dark:bg-green-900/20">
                          <p className="text-sm text-green-700 dark:text-green-300">
                            ✓ Playlist ID: {form.youtubePlaylistId}
                          </p>
                        </div>
                      )}

                      {/* Display Video IDs if set */}
                      {form.youtubeVideoIds.length > 0 &&
                        !form.youtubePlaylistId && (
                          <div className="p-3 mt-4 rounded-lg bg-green-50 dark:bg-green-900/20">
                            <p className="text-sm text-green-700 dark:text-green-300">
                              ✓ {form.youtubeVideoIds.length} video(s) ready to
                              add
                            </p>
                          </div>
                        )}
                    </div>
                  )}

                  {/* 🔹 ADD THIS: Show message when upload is selected */}
                  {form.videoSource === "upload" && (
                    <div className="p-4 border border-gray-200 rounded-lg bg-gray-50 dark:bg-gray-800">
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        📁 You selected "Upload Videos". You can add videos
                        after creating the course.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Thumbnail Upload */}
              <div className="p-6 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 rounded-xl animate-fadeIn">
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
                        Drag and drop or click to upload
                      </p>
                      <p className="text-sm text-gray-400">
                        PNG, JPG, GIF up to 5MB (1280x720 recommended)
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

              {/* Publish Options */}
              <div className="p-6 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 rounded-xl animate-fadeIn">
                <h2 className="flex items-center mb-6 text-xl font-bold text-gray-800 dark:text-white">
                  <Sparkles className="w-5 h-5 mr-2 text-yellow-600" />
                  Publish Settings
                </h2>

                <div className="space-y-4">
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
                        Publish immediately
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Make this course available to students right away
                      </p>
                    </div>
                  </label>

                  <div className="p-4 border border-yellow-200 rounded-lg bg-yellow-50 dark:bg-yellow-900/20 dark:border-yellow-800">
                    <div className="flex items-start space-x-3">
                      <AlertCircle className="w-5 h-5 text-yellow-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-yellow-800 dark:text-yellow-300">
                          Review your course before publishing
                        </p>
                        <p className="text-sm text-yellow-700 dark:text-yellow-400">
                          Make sure all information is accurate and complete.
                          You can always edit later.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Summary */}
              <div className="p-6 bg-white border border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 rounded-xl animate-fadeIn">
                <h2 className="mb-4 text-xl font-bold text-gray-800 dark:text-white">
                  Course Summary
                </h2>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Title</p>
                    <p className="font-medium text-gray-800 dark:text-white">
                      {form.title || "Not set"}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Category</p>
                    <p className="font-medium text-gray-800 dark:text-white">
                      {form.category || "Not set"}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Level</p>
                    <p className="font-medium text-gray-800 dark:text-white">
                      {form.level}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Duration</p>
                    <p className="font-medium text-gray-800 dark:text-white">
                      {form.duration || "Not set"}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Price</p>
                    <p className="font-medium text-gray-800 dark:text-white">
                      {form.price ? `$${form.price}` : "Free"}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">
                      Video Source
                    </p>
                    <p className="font-medium text-gray-800 dark:text-white">
                      {form.videoSource === "youtube"
                        ? "YouTube Videos"
                        : "Upload Videos"}
                      {form.videoSource === "youtube" &&
                        form.youtubeVideoIds.length > 0 &&
                        ` (${form.youtubeVideoIds.length} videos)`}
                      {form.videoSource === "youtube" &&
                        form.youtubePlaylistId &&
                        " (Playlist)"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex justify-between">
                <button
                  type="button"
                  onClick={handleBack}
                  className="px-6 py-2 transition-colors border border-gray-200 rounded-lg dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex items-center px-6 py-2 space-x-2 text-white transition-all duration-300 rounded-lg bg-gradient-to-r from-green-600 to-blue-600 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white rounded-full border-t-transparent animate-spin"></div>
                      <span>Creating...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>Create Course</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}