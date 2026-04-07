import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../../api/authApi";
import { useAuth } from "../../hooks/useAuth";
import {
  EnvelopeIcon,
  LockClosedIcon,
  EyeIcon,
  EyeSlashIcon,
} from "@heroicons/react/24/outline";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import { validateEmail } from "../../utils/helper";
import { showToast } from "../../utils/toast";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  // Demo credentials for quick testing
  const DEMO_CREDENTIALS = {
    student: { email: "student@example.com", password: "student123" },
    instructor: { email: "instructor@example.com", password: "instructor123" },
    admin: { email: "admin@example.com", password: "admin123" },
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.email) {
      newErrors.email = "Email is required";
    } else if (!validateEmail(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Mark all fields as touched
    setTouched({
      email: true,
      password: true,
    });

    if (!validateForm()) return;

    setLoading(true);

    try {
      const res = await loginUser(formData.email, formData.password);

      if (res.success && res.data) {
        // Use the auth context to login
        await login(res.data.user, res.data.token);

        showToast.success(`Welcome back, ${res.data.user.name || "User"}! 🎉`);

        // Navigate based on user role
        if (res.data.user.role === "admin") {
          navigate("/admin/dashboard");
        } else if (res.data.user.role === "instructor") {
          navigate("/instructor/dashboard");
        } else {
          navigate("/dashboard");
        }
      } else {
        showToast.error(res.message || "Login failed");
      }
    } catch (err) {
      console.error("Login error:", err);

      if (err.response?.status === 401) {
        showToast.error("Invalid email or password");
        setErrors({
          email: "Invalid credentials",
          password: "Invalid credentials",
        });
      } else if (err.response?.status === 403) {
        showToast.error(
          "Your account has been deactivated. Please contact support."
        );
      } else if (err.message === "Network Error") {
        showToast.error("Network error. Please check your connection.");
      } else {
        showToast.error(err.message || "An error occurred. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const fillDemoCredentials = (role) => {
    setFormData(DEMO_CREDENTIALS[role]);
    setTouched({ email: true, password: true });
    setErrors({});
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-4 bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="w-full max-w-md">
        {/* Logo and Title */}
        <div className="mb-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 mb-4 shadow-lg bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl">
            <span className="text-2xl font-bold text-white">AI</span>
          </div>
          <h1 className="mb-2 text-3xl font-bold text-gray-900 dark:text-white">
            Welcome Back
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Sign in to continue to AI-LMS
          </p>
        </div>

        {/* Demo Login Cards */}
        <div className="grid grid-cols-3 gap-2 mb-6">
          <button
            onClick={() => fillDemoCredentials("student")}
            className="p-2 text-xs text-green-700 transition-colors bg-green-100 rounded-lg dark:bg-green-900/30 dark:text-green-300 hover:bg-green-200 dark:hover:bg-green-900/50"
          >
            👨‍🎓 Student
          </button>
          <button
            onClick={() => fillDemoCredentials("instructor")}
            className="p-2 text-xs text-blue-700 transition-colors bg-blue-100 rounded-lg dark:bg-blue-900/30 dark:text-blue-300 hover:bg-blue-200 dark:hover:bg-blue-900/50"
          >
            👨‍🏫 Instructor
          </button>
          <button
            onClick={() => fillDemoCredentials("admin")}
            className="p-2 text-xs text-purple-700 transition-colors bg-purple-100 rounded-lg dark:bg-purple-900/30 dark:text-purple-300 hover:bg-purple-200 dark:hover:bg-purple-900/50"
          >
            👑 Admin
          </button>
        </div>

        {/* Login Form */}
        <div className="p-8 bg-white shadow-xl dark:bg-gray-800 rounded-2xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            <Input
              label="Email Address"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              onBlur={handleBlur}
              error={touched.email ? errors.email : ""}
              icon={EnvelopeIcon}
              placeholder="Enter your email"
              disabled={loading}
              required
            />

            <div className="relative">
              <Input
                label="Password"
                name="password"
                type={showPassword ? "text" : "password"}
                value={formData.password}
                onChange={handleChange}
                onBlur={handleBlur}
                error={touched.password ? errors.password : ""}
                icon={LockClosedIcon}
                placeholder="Enter your password"
                disabled={loading}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute text-gray-400 transition-colors right-3 top-9 hover:text-gray-600 dark:hover:text-gray-300"
              >
                {showPassword ? (
                  <EyeSlashIcon className="w-5 h-5" />
                ) : (
                  <EyeIcon className="w-5 h-5" />
                )}
              </button>
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Remember me
                </span>
              </label>
              <Link
                to="/forgot-password"
                className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
              >
                Forgot password?
              </Link>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              loading={loading}
            >
              Sign In
            </Button>

            {/* Sign Up Link */}
            <p className="text-sm text-center text-gray-600 dark:text-gray-400">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="font-medium text-blue-600 dark:text-blue-400 hover:underline"
              >
                Sign up
              </Link>
            </p>
          </form>

          {/* Social Login (Optional) */}
          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200 dark:border-gray-700"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 text-gray-500 bg-white dark:bg-gray-800">
                  Or continue with
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 mt-6">
              <button className="flex items-center justify-center px-4 py-2 transition-colors border border-gray-300 rounded-lg dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700">
                <img
                  src="https://www.google.com/favicon.ico"
                  alt="Google"
                  className="w-5 h-5"
                />
              </button>
              <button className="flex items-center justify-center px-4 py-2 transition-colors border border-gray-300 rounded-lg dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700">
                <img
                  src="https://github.com/favicon.ico"
                  alt="GitHub"
                  className="w-5 h-5"
                />
              </button>
              <button className="flex items-center justify-center px-4 py-2 transition-colors border border-gray-300 rounded-lg dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700">
                <img
                  src="https://www.microsoft.com/favicon.ico"
                  alt="Microsoft"
                  className="w-5 h-5"
                />
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <p className="mt-8 text-xs text-center text-gray-500 dark:text-gray-500">
          © {new Date().getFullYear()} AI-LMS. All rights reserved.
        </p>
      </div>
    </div>
  );
}
