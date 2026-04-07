import { useState } from "react";
import {
  XMarkIcon,
  PhotoIcon,
  DocumentTextIcon,
  TagIcon,
  CurrencyDollarIcon,
  AcademicCapIcon,
} from "@heroicons/react/24/outline";
import Button from "../common/Button";
import Input from "../common/Input";
import Modal from "../common/Modal";

export default function CourseForm({
  onSubmit,
  onClose,
  initialData = null,
  isOpen,
}) {
  const [formData, setFormData] = useState({
    title: initialData?.title || "",
    description: initialData?.description || "",
    shortDescription: initialData?.shortDescription || "",
    category: initialData?.category || "programming",
    level: initialData?.level || "beginner",
    price: initialData?.price || 0,
    duration: initialData?.duration || "",
    prerequisites: initialData?.prerequisites || [],
    learningOutcomes: initialData?.learningOutcomes || [],
    thumbnail: initialData?.thumbnail || "",
    tags: initialData?.tags || [],
  });

  const [errors, setErrors] = useState({});
  const [currentPrerequisite, setCurrentPrerequisite] = useState("");
  const [currentOutcome, setCurrentOutcome] = useState("");
  const [currentTag, setCurrentTag] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imagePreview, setImagePreview] = useState(
    initialData?.thumbnail || null
  );

  const categories = [
    { value: "programming", label: "Programming", icon: "💻" },
    { value: "design", label: "Design", icon: "🎨" },
    { value: "business", label: "Business", icon: "📊" },
    { value: "marketing", label: "Marketing", icon: "📈" },
    { value: "data-science", label: "Data Science", icon: "📊" },
    { value: "ai-ml", label: "AI & Machine Learning", icon: "🤖" },
    { value: "other", label: "Other", icon: "📚" },
  ];

  const levels = [
    { value: "beginner", label: "Beginner", color: "green" },
    { value: "intermediate", label: "Intermediate", color: "yellow" },
    { value: "advanced", label: "Advanced", color: "red" },
  ];

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = "Course title is required";
    } else if (formData.title.length < 5) {
      newErrors.title = "Title must be at least 5 characters";
    }

    if (!formData.description.trim()) {
      newErrors.description = "Course description is required";
    } else if (formData.description.length < 20) {
      newErrors.description = "Description must be at least 20 characters";
    }

    if (!formData.category) {
      newErrors.category = "Category is required";
    }

    if (formData.price < 0) {
      newErrors.price = "Price cannot be negative";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error for this field
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleAddPrerequisite = () => {
    if (currentPrerequisite.trim()) {
      setFormData((prev) => ({
        ...prev,
        prerequisites: [...prev.prerequisites, currentPrerequisite.trim()],
      }));
      setCurrentPrerequisite("");
    }
  };

  const handleRemovePrerequisite = (index) => {
    setFormData((prev) => ({
      ...prev,
      prerequisites: prev.prerequisites.filter((_, i) => i !== index),
    }));
  };

  const handleAddOutcome = () => {
    if (currentOutcome.trim()) {
      setFormData((prev) => ({
        ...prev,
        learningOutcomes: [...prev.learningOutcomes, currentOutcome.trim()],
      }));
      setCurrentOutcome("");
    }
  };

  const handleRemoveOutcome = (index) => {
    setFormData((prev) => ({
      ...prev,
      learningOutcomes: prev.learningOutcomes.filter((_, i) => i !== index),
    }));
  };

  const handleAddTag = () => {
    if (currentTag.trim() && !formData.tags.includes(currentTag.trim())) {
      setFormData((prev) => ({
        ...prev,
        tags: [...prev.tags, currentTag.trim()],
      }));
      setCurrentTag("");
    }
  };

  const handleRemoveTag = (index) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.filter((_, i) => i !== index),
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
        setFormData((prev) => ({ ...prev, thumbnail: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      await onSubmit(formData);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? "Edit Course" : "Create New Course"}
      size="xl"
      footer={
        <div className="flex gap-3">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="courseForm" loading={isSubmitting}>
            {initialData ? "Update Course" : "Create Course"}
          </Button>
        </div>
      }
    >
      <form id="courseForm" onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <div className="space-y-4">
          <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white">
            <DocumentTextIcon className="w-5 h-5 text-blue-500" />
            Basic Information
          </h3>

          <Input
            label="Course Title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            error={errors.title}
            placeholder="e.g., Introduction to React"
            required
          />

          <Input
            label="Short Description"
            name="shortDescription"
            value={formData.shortDescription}
            onChange={handleChange}
            placeholder="Brief overview of the course (max 200 characters)"
            maxLength={200}
          />

          <div>
            <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
              Full Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={4}
              className={`
                w-full px-4 py-2.5 bg-white dark:bg-gray-800 border-2 rounded-lg
                transition-all duration-200 outline-none
                ${
                  errors.description
                    ? "border-red-500 focus:ring-red-500/20"
                    : "border-gray-300 dark:border-gray-600 focus:border-blue-500 focus:ring-blue-500/20"
                }
                focus:ring-4 dark:text-white
              `}
              placeholder="Detailed description of the course content and objectives..."
            />
            {errors.description && (
              <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                {errors.description}
              </p>
            )}
          </div>
        </div>

        {/* Category and Level */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
              Category
            </label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className={`
                w-full px-4 py-2.5 bg-white dark:bg-gray-800 border-2 rounded-lg
                transition-all duration-200 outline-none
                ${
                  errors.category
                    ? "border-red-500 focus:ring-red-500/20"
                    : "border-gray-300 dark:border-gray-600 focus:border-blue-500 focus:ring-blue-500/20"
                }
                focus:ring-4 dark:text-white
              `}
            >
              {categories.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.icon} {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
              Difficulty Level
            </label>
            <select
              name="level"
              value={formData.level}
              onChange={handleChange}
              className="w-full px-4 py-2.5 bg-white dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-600 rounded-lg focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 transition-all duration-200 outline-none dark:text-white"
            >
              {levels.map((level) => (
                <option key={level.value} value={level.value}>
                  {level.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Price and Duration */}
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Price ($)"
            type="number"
            name="price"
            value={formData.price}
            onChange={handleChange}
            icon={CurrencyDollarIcon}
            error={errors.price}
            min="0"
            step="0.01"
          />

          <Input
            label="Duration"
            name="duration"
            value={formData.duration}
            onChange={handleChange}
            placeholder="e.g., 6 weeks"
            icon={AcademicCapIcon}
          />
        </div>

        {/* Thumbnail Upload */}
        <div>
          <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
            Course Thumbnail
          </label>
          <div className="flex items-center gap-4">
            <div className="relative w-32 h-32 overflow-hidden border-2 border-gray-300 border-dashed rounded-lg dark:border-gray-600">
              {imagePreview ? (
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="object-cover w-full h-full"
                />
              ) : (
                <div className="flex items-center justify-center w-full h-full bg-gray-50 dark:bg-gray-800">
                  <PhotoIcon className="w-8 h-8 text-gray-400" />
                </div>
              )}
            </div>
            <div className="flex-1">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
                id="thumbnail-upload"
              />
              <label
                htmlFor="thumbnail-upload"
                className="inline-block px-4 py-2 text-gray-700 transition-colors bg-gray-100 rounded-lg cursor-pointer dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
              >
                Choose Image
              </label>
              <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                Recommended size: 1280x720px (16:9 ratio)
              </p>
            </div>
          </div>
        </div>

        {/* Prerequisites */}
        <div>
          <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
            Prerequisites
          </label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={currentPrerequisite}
              onChange={(e) => setCurrentPrerequisite(e.target.value)}
              onKeyPress={(e) =>
                e.key === "Enter" &&
                (e.preventDefault(), handleAddPrerequisite())
              }
              placeholder="Add a prerequisite..."
              className="flex-1 px-4 py-2 transition-all duration-200 bg-white border-2 border-gray-300 rounded-lg outline-none dark:bg-gray-800 dark:border-gray-600 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 dark:text-white"
            />
            <Button onClick={handleAddPrerequisite} size="sm">
              Add
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {formData.prerequisites.map((prereq, index) => (
              <span
                key={index}
                className="inline-flex items-center gap-1 px-3 py-1 text-sm text-gray-700 bg-gray-100 rounded-full dark:bg-gray-700 dark:text-gray-300"
              >
                {prereq}
                <button
                  type="button"
                  onClick={() => handleRemovePrerequisite(index)}
                  className="transition-colors hover:text-red-500"
                >
                  <XMarkIcon className="w-4 h-4" />
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Learning Outcomes */}
        <div>
          <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
            Learning Outcomes
          </label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={currentOutcome}
              onChange={(e) => setCurrentOutcome(e.target.value)}
              onKeyPress={(e) =>
                e.key === "Enter" && (e.preventDefault(), handleAddOutcome())
              }
              placeholder="What will students learn?"
              className="flex-1 px-4 py-2 transition-all duration-200 bg-white border-2 border-gray-300 rounded-lg outline-none dark:bg-gray-800 dark:border-gray-600 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 dark:text-white"
            />
            <Button onClick={handleAddOutcome} size="sm">
              Add
            </Button>
          </div>
          <ul className="space-y-2">
            {formData.learningOutcomes.map((outcome, index) => (
              <li
                key={index}
                className="flex items-center justify-between px-4 py-2 rounded-lg bg-gray-50 dark:bg-gray-700/50"
              >
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  {outcome}
                </span>
                <button
                  type="button"
                  onClick={() => handleRemoveOutcome(index)}
                  className="text-red-500 transition-colors hover:text-red-600"
                >
                  <XMarkIcon className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Tags */}
        <div>
          <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
            Tags
          </label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={currentTag}
              onChange={(e) => setCurrentTag(e.target.value)}
              onKeyPress={(e) =>
                e.key === "Enter" && (e.preventDefault(), handleAddTag())
              }
              placeholder="Add tags..."
              className="flex-1 px-4 py-2 transition-all duration-200 bg-white border-2 border-gray-300 rounded-lg outline-none dark:bg-gray-800 dark:border-gray-600 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 dark:text-white"
            />
            <Button onClick={handleAddTag} size="sm">
              Add
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {formData.tags.map((tag, index) => (
              <span
                key={index}
                className="inline-flex items-center gap-1 px-3 py-1 text-sm text-blue-700 bg-blue-100 rounded-full dark:bg-blue-900/30 dark:text-blue-300"
              >
                <TagIcon className="w-3 h-3" />
                {tag}
                <button
                  type="button"
                  onClick={() => handleRemoveTag(index)}
                  className="transition-colors hover:text-red-500"
                >
                  <XMarkIcon className="w-4 h-4" />
                </button>
              </span>
            ))}
          </div>
        </div>
      </form>
    </Modal>
  );
}
