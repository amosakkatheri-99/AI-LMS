import { useState, useEffect } from "react";
import { useAuth } from "../../hooks/useAuth";
import {
  getProfile,
  updateProfile,
  changePassword,
  updateProfileAvatar,
} from "../../api/userApi";
import { getMyEnrollments } from "../../api/enrollmentApi";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Award,
  BookOpen,
  Clock,
  Save,
  Camera,
  Lock,
  Eye,
  EyeOff,
  CheckCircle,
  XCircle,
  Edit2,
  X,
  Activity,
} from "lucide-react";
import { formatDate } from "../../utils/helper";
import { showToast } from "../../utils/toast";

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState(null);
  const [enrollments, setEnrollments] = useState([]);
  const [activeTab, setActiveTab] = useState("profile");
  const [isEditing, setIsEditing] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  // Image upload states
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    bio: "",
    dateOfBirth: "",
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [passwordErrors, setPasswordErrors] = useState({});
  const [changePasswordMode, setChangePasswordMode] = useState(false);

  // Fetch profile data on mount
  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    try {
      setLoading(true);

      // Fetch profile
      const profileRes = await getProfile();
      console.log("Profile response:", profileRes);

      if (profileRes.success && profileRes.data) {
        setProfile(profileRes.data);
      }

      // Try to fetch enrollments separately
      try {
        const enrollmentsRes = await getMyEnrollments();
        setEnrollments(
          enrollmentsRes.data?.enrollments || enrollmentsRes.data || []
        );
      } catch (enrollError) {
        console.log("Enrollments not available:", enrollError.message);
        setEnrollments([]);
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
      showToast.error("Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  // Update form data when profile changes
  useEffect(() => {
    if (profile) {
      setFormData({
        name: profile.name || "",
        email: profile.email || "",
        phone: profile.profile?.phone || "",
        address: profile.profile?.address || "",
        bio: profile.profile?.bio || "",
        dateOfBirth: profile.profile?.dateOfBirth?.split("T")[0] || "",
      });
    }
  }, [profile]);

  // Handle image selection
  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        showToast.error("Image size should be less than 2MB");
        return;
      }

      if (!file.type.startsWith("image/")) {
        showToast.error("Please upload an image file");
        return;
      }

      setSelectedImage(file);

      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle image upload
  const handleImageUpload = async () => {
    if (!selectedImage) return;

    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append("avatar", selectedImage);

      const response = await updateProfileAvatar(formData);

      if (response.success) {
        setProfile(response.data);
        setImagePreview(null);
        setSelectedImage(null);
        showToast.success("Profile picture updated successfully!");
      }
    } catch (error) {
      console.error("Error uploading image:", error);
      showToast.error("Failed to upload image");
    } finally {
      setUploadingImage(false);
    }
  };

  // Cancel image upload
  const cancelImageUpload = () => {
    setSelectedImage(null);
    setImagePreview(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData((prev) => ({ ...prev, [name]: value }));

    if (passwordErrors[name]) {
      setPasswordErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validatePassword = () => {
    const errors = {};

    if (changePasswordMode) {
      if (!passwordData.currentPassword) {
        errors.currentPassword = "Current password is required";
      }

      if (!passwordData.newPassword) {
        errors.newPassword = "New password is required";
      } else if (passwordData.newPassword.length < 6) {
        errors.newPassword = "Password must be at least 6 characters";
      }

      if (passwordData.newPassword !== passwordData.confirmPassword) {
        errors.confirmPassword = "Passwords do not match";
      }
    }

    setPasswordErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      console.log(
        "Submitting profile data:",
        JSON.stringify(formData, null, 2)
      );

      const updated = await updateProfile(formData);
      console.log("Updated profile response:", updated);

      if (updated.success && updated.data) {
        setProfile(updated.data);

        if (updateUser) {
          updateUser(updated.data);
        }

        showToast.success("Profile updated successfully!");
        setIsEditing(false);
      } else {
        showToast.error("Failed to update profile");
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      console.error("Error response:", error.response?.data);
      showToast.error(
        error.response?.data?.message || "Failed to update profile"
      );
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    if (!validatePassword()) return;

    setSaving(true);

    try {
      await changePassword(
        passwordData.currentPassword,
        passwordData.newPassword
      );
      showToast.success("Password changed successfully!");
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setChangePasswordMode(false);
    } catch (error) {
      console.error("Error changing password:", error);
      showToast.error(
        error.response?.data?.message || "Failed to change password"
      );
    } finally {
      setSaving(false);
    }
  };

  const cancelEdit = () => {
    // Reset form data to current profile data
    setFormData({
      name: profile?.name || "",
      email: profile?.email || "",
      phone: profile?.profile?.phone || "",
      address: profile?.profile?.address || "",
      bio: profile?.profile?.bio || "",
      dateOfBirth: profile?.profile?.dateOfBirth?.split("T")[0] || "",
    });
    setIsEditing(false);
  };

  const cancelPasswordChange = () => {
    setPasswordData({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
    setChangePasswordMode(false);
    setPasswordErrors({});
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 border-4 border-blue-600 rounded-full border-t-transparent animate-spin"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen transition-colors duration-300 bg-gray-50 dark:bg-gray-900">
      <div className="px-4 py-8 mx-auto max-w-7xl sm:px-6 lg:px-8">
        {/* Profile Header */}
        <div className="mb-6 overflow-hidden bg-white shadow-sm dark:bg-gray-800 rounded-xl">
          <div className="h-32 bg-gradient-to-r from-blue-600 to-purple-600"></div>
          <div className="px-6 pb-6">
            <div className="flex flex-col -mt-12 md:flex-row md:items-end">
              <div className="relative">
                <div className="relative group">
                  <img
                    src={
                      imagePreview ||
                      profile?.avatar ||
                      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
                    }
                    alt={profile?.name}
                    className="w-24 h-24 border-4 border-white shadow-lg rounded-xl dark:border-gray-800 object-cover"
                  />

                  <label className="absolute bottom-0 right-0 p-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors cursor-pointer">
                    <Camera className="w-4 h-4" />
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleImageSelect}
                      disabled={uploadingImage}
                    />
                  </label>

                  {selectedImage && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-xl">
                      <div className="flex space-x-2">
                        <button
                          onClick={handleImageUpload}
                          disabled={uploadingImage}
                          className="p-1 text-white bg-green-600 rounded-lg hover:bg-green-700 disabled:opacity-50"
                          title="Upload"
                        >
                          {uploadingImage ? (
                            <div className="w-4 h-4 border-2 border-white rounded-full border-t-transparent animate-spin"></div>
                          ) : (
                            <CheckCircle className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          onClick={cancelImageUpload}
                          className="p-1 text-white bg-red-600 rounded-lg hover:bg-red-700"
                          title="Cancel"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex-1 mt-4 md:mt-0 md:ml-6">
                <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                  {profile?.name}
                </h1>
                <p className="text-gray-600 dark:text-gray-400">
                  {profile?.email}
                </p>
              </div>
              <div className="mt-4 md:mt-0">
                <span
                  className={`px-3 py-1 rounded-full text-sm font-medium ${
                    profile?.role === "admin"
                      ? "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300"
                      : profile?.role === "instructor"
                      ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300"
                      : "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300"
                  }`}
                >
                  {profile?.role}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 gap-4 mb-6 md:grid-cols-4">
          <div className="p-4 bg-white border-l-4 border-blue-500 shadow-sm dark:bg-gray-800 rounded-xl">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Enrolled Courses
            </p>
            <p className="text-2xl font-bold text-gray-800 dark:text-white">
              {enrollments.length}
            </p>
          </div>
          <div className="p-4 bg-white border-l-4 border-green-500 shadow-sm dark:bg-gray-800 rounded-xl">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Completed
            </p>
            <p className="text-2xl font-bold text-green-600">
              {enrollments.filter((e) => e.status === "completed").length}
            </p>
          </div>
          <div className="p-4 bg-white border-l-4 border-yellow-500 shadow-sm dark:bg-gray-800 rounded-xl">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              In Progress
            </p>
            <p className="text-2xl font-bold text-yellow-600">
              {enrollments.filter((e) => e.status === "active").length}
            </p>
          </div>
          <div className="p-4 bg-white border-l-4 border-purple-500 shadow-sm dark:bg-gray-800 rounded-xl">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Certificates
            </p>
            <p className="text-2xl font-bold text-purple-600">
              {enrollments.filter((e) => e.certificateIssued).length}
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="overflow-hidden bg-white shadow-sm dark:bg-gray-800 rounded-xl">
          <div className="border-b border-gray-200 dark:border-gray-700">
            <nav className="flex px-6 space-x-4">
              <button
                onClick={() => setActiveTab("profile")}
                className={`py-3 text-sm font-medium transition-colors relative ${
                  activeTab === "profile"
                    ? "text-blue-600 dark:text-blue-400"
                    : "text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
                }`}
              >
                Profile Information
                {activeTab === "profile" && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></div>
                )}
              </button>
              <button
                onClick={() => setActiveTab("security")}
                className={`py-3 text-sm font-medium transition-colors relative ${
                  activeTab === "security"
                    ? "text-blue-600 dark:text-blue-400"
                    : "text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
                }`}
              >
                Security
                {activeTab === "security" && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></div>
                )}
              </button>
              <button
                onClick={() => setActiveTab("activity")}
                className={`py-3 text-sm font-medium transition-colors relative ${
                  activeTab === "activity"
                    ? "text-blue-600 dark:text-blue-400"
                    : "text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
                }`}
              >
                Activity Log
                {activeTab === "activity" && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></div>
                )}
              </button>
            </nav>
          </div>

          <div className="p-6">
            {/* Profile Tab */}
            {activeTab === "profile" && (
              <div>
                {!isEditing ? (
                  // View Mode
                  <div>
                    <div className="flex justify-end mb-4">
                      <button
                        onClick={() => setIsEditing(true)}
                        className="flex items-center px-4 py-2 space-x-2 text-white transition-colors bg-blue-600 rounded-lg hover:bg-blue-700"
                      >
                        <Edit2 className="w-4 h-4" />
                        <span>Edit Profile</span>
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                      <div>
                        <label className="block text-sm font-medium text-gray-500 dark:text-gray-400">
                          Full Name
                        </label>
                        <p className="mt-1 text-lg text-gray-800 dark:text-white">
                          {profile?.name}
                        </p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500 dark:text-gray-400">
                          Email Address
                        </label>
                        <p className="mt-1 text-lg text-gray-800 dark:text-white">
                          {profile?.email}
                        </p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500 dark:text-gray-400">
                          Phone Number
                        </label>
                        <p className="mt-1 text-lg text-gray-800 dark:text-white">
                          {profile?.profile?.phone || "Not provided"}
                        </p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500 dark:text-gray-400">
                          Date of Birth
                        </label>
                        <p className="mt-1 text-lg text-gray-800 dark:text-white">
                          {profile?.profile?.dateOfBirth
                            ? formatDate(profile.profile.dateOfBirth)
                            : "Not provided"}
                        </p>
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-500 dark:text-gray-400">
                          Address
                        </label>
                        <p className="mt-1 text-lg text-gray-800 dark:text-white">
                          {profile?.profile?.address || "Not provided"}
                        </p>
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-500 dark:text-gray-400">
                          Bio
                        </label>
                        <p className="mt-1 text-lg text-gray-800 dark:text-white">
                          {profile?.profile?.bio || "No bio provided"}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  // Edit Mode
                  <form onSubmit={handleProfileSubmit}>
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                      <div>
                        <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                          Full Name
                        </label>
                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleInputChange}
                          className="w-full px-4 py-2 border border-gray-200 rounded-lg dark:border-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                          Email Address
                        </label>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          className="w-full px-4 py-2 border border-gray-200 rounded-lg dark:border-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                          Phone Number
                        </label>
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          className="w-full px-4 py-2 border border-gray-200 rounded-lg dark:border-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                          Date of Birth
                        </label>
                        <input
                          type="date"
                          name="dateOfBirth"
                          value={formData.dateOfBirth}
                          onChange={handleInputChange}
                          className="w-full px-4 py-2 border border-gray-200 rounded-lg dark:border-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                          Address
                        </label>
                        <input
                          type="text"
                          name="address"
                          value={formData.address}
                          onChange={handleInputChange}
                          className="w-full px-4 py-2 border border-gray-200 rounded-lg dark:border-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                          Bio
                        </label>
                        <textarea
                          name="bio"
                          value={formData.bio}
                          onChange={handleInputChange}
                          rows="4"
                          className="w-full px-4 py-2 border border-gray-200 rounded-lg dark:border-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                          placeholder="Tell us about yourself..."
                        />
                      </div>
                    </div>
                    <div className="flex justify-end mt-6 space-x-3">
                      <button
                        type="button"
                        onClick={cancelEdit}
                        className="px-6 py-2 text-gray-700 transition-colors border border-gray-300 rounded-lg dark:text-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={saving}
                        className="flex items-center px-6 py-2 space-x-2 text-white transition-colors bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50"
                      >
                        {saving ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white rounded-full border-t-transparent animate-spin"></div>
                            <span>Saving...</span>
                          </>
                        ) : (
                          <>
                            <Save className="w-4 h-4" />
                            <span>Save Changes</span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* Security Tab */}
            {activeTab === "security" && (
              <div>
                {!changePasswordMode ? (
                  // View Mode
                  <div>
                    <div className="flex justify-end mb-4">
                      <button
                        onClick={() => setChangePasswordMode(true)}
                        className="flex items-center px-4 py-2 space-x-2 text-white transition-colors bg-blue-600 rounded-lg hover:bg-blue-700"
                      >
                        <Lock className="w-4 h-4" />
                        <span>Change Password</span>
                      </button>
                    </div>
                    <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                      <p className="text-gray-600 dark:text-gray-400">
                        Password security is important. Click the button above
                        to change your password.
                      </p>
                    </div>
                  </div>
                ) : (
                  // Change Password Mode
                  <form onSubmit={handlePasswordSubmit} className="max-w-md">
                    <div className="space-y-4">
                      <div>
                        <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                          Current Password
                        </label>
                        <div className="relative">
                          <Lock className="absolute w-5 h-5 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
                          <input
                            type={showPassword ? "text" : "password"}
                            name="currentPassword"
                            value={passwordData.currentPassword}
                            onChange={handlePasswordChange}
                            className={`w-full pl-10 pr-10 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white ${
                              passwordErrors.currentPassword
                                ? "border-red-500"
                                : "border-gray-200 dark:border-gray-700"
                            }`}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute text-gray-400 transform -translate-y-1/2 right-3 top-1/2"
                          >
                            {showPassword ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                        {passwordErrors.currentPassword && (
                          <p className="mt-1 text-xs text-red-600">
                            {passwordErrors.currentPassword}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                          New Password
                        </label>
                        <div className="relative">
                          <Lock className="absolute w-5 h-5 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
                          <input
                            type={showNewPassword ? "text" : "password"}
                            name="newPassword"
                            value={passwordData.newPassword}
                            onChange={handlePasswordChange}
                            className={`w-full pl-10 pr-10 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white ${
                              passwordErrors.newPassword
                                ? "border-red-500"
                                : "border-gray-200 dark:border-gray-700"
                            }`}
                          />
                          <button
                            type="button"
                            onClick={() => setShowNewPassword(!showNewPassword)}
                            className="absolute text-gray-400 transform -translate-y-1/2 right-3 top-1/2"
                          >
                            {showNewPassword ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                        {passwordErrors.newPassword && (
                          <p className="mt-1 text-xs text-red-600">
                            {passwordErrors.newPassword}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                          Confirm New Password
                        </label>
                        <div className="relative">
                          <Lock className="absolute w-5 h-5 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
                          <input
                            type={showNewPassword ? "text" : "password"}
                            name="confirmPassword"
                            value={passwordData.confirmPassword}
                            onChange={handlePasswordChange}
                            className={`w-full pl-10 pr-10 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white ${
                              passwordErrors.confirmPassword
                                ? "border-red-500"
                                : "border-gray-200 dark:border-gray-700"
                            }`}
                          />
                        </div>
                        {passwordErrors.confirmPassword && (
                          <p className="mt-1 text-xs text-red-600">
                            {passwordErrors.confirmPassword}
                          </p>
                        )}
                      </div>

                      <div className="mt-4">
                        <p className="mb-2 text-sm text-gray-600 dark:text-gray-400">
                          Password requirements:
                        </p>
                        <ul className="space-y-1">
                          <li className="flex items-center space-x-2 text-xs">
                            {passwordData.newPassword.length >= 6 ? (
                              <CheckCircle className="w-3 h-3 text-green-500" />
                            ) : (
                              <XCircle className="w-3 h-3 text-gray-400" />
                            )}
                            <span
                              className={
                                passwordData.newPassword.length >= 6
                                  ? "text-green-600"
                                  : "text-gray-500"
                              }
                            >
                              At least 6 characters
                            </span>
                          </li>
                          <li className="flex items-center space-x-2 text-xs">
                            {/[A-Z]/.test(passwordData.newPassword) ? (
                              <CheckCircle className="w-3 h-3 text-green-500" />
                            ) : (
                              <XCircle className="w-3 h-3 text-gray-400" />
                            )}
                            <span
                              className={
                                /[A-Z]/.test(passwordData.newPassword)
                                  ? "text-green-600"
                                  : "text-gray-500"
                              }
                            >
                              Contains uppercase letter
                            </span>
                          </li>
                          <li className="flex items-center space-x-2 text-xs">
                            {/[0-9]/.test(passwordData.newPassword) ? (
                              <CheckCircle className="w-3 h-3 text-green-500" />
                            ) : (
                              <XCircle className="w-3 h-3 text-gray-400" />
                            )}
                            <span
                              className={
                                /[0-9]/.test(passwordData.newPassword)
                                  ? "text-green-600"
                                  : "text-gray-500"
                              }
                            >
                              Contains number
                            </span>
                          </li>
                        </ul>
                      </div>
                    </div>

                    <div className="flex justify-end mt-6 space-x-3">
                      <button
                        type="button"
                        onClick={cancelPasswordChange}
                        className="px-6 py-2 text-gray-700 transition-colors border border-gray-300 rounded-lg dark:text-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={saving}
                        className="flex items-center px-6 py-2 space-x-2 text-white transition-colors bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50"
                      >
                        {saving ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white rounded-full border-t-transparent animate-spin"></div>
                            <span>Updating...</span>
                          </>
                        ) : (
                          <>
                            <Save className="w-4 h-4" />
                            <span>Change Password</span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* Activity Tab */}
            {activeTab === "activity" && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                  Recent Activity
                </h3>
                {enrollments.length === 0 ? (
                  <div className="p-8 text-center bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                    <Activity className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                    <p className="text-gray-500 dark:text-gray-400">
                      No recent activity found
                    </p>
                    <p className="text-sm text-gray-400 dark:text-gray-500">
                      Your activities like course enrollments, lesson
                      completions will appear here
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {enrollments.map((enrollment) => (
                      <div
                        key={enrollment._id}
                        className="flex items-start p-4 space-x-3 rounded-lg bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      >
                        <BookOpen className="w-5 h-5 text-blue-500 mt-0.5" />
                        <div className="flex-1">
                          <p className="text-sm text-gray-800 dark:text-white">
                            Enrolled in{" "}
                            <span className="font-medium">
                              {enrollment.course?.title}
                            </span>
                          </p>
                          <div className="flex items-center mt-1 space-x-3">
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {formatDate(enrollment.enrolledAt)}
                            </p>
                            <span
                              className={`px-2 py-0.5 text-xs rounded-full ${
                                enrollment.status === "active"
                                  ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300"
                                  : enrollment.status === "completed"
                                  ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300"
                                  : "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300"
                              }`}
                            >
                              {enrollment.status}
                            </span>
                          </div>
                        </div>
                        {enrollment.progress > 0 && (
                          <div className="text-right">
                            <span className="text-sm font-medium text-blue-600">
                              {enrollment.progress}%
                            </span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
