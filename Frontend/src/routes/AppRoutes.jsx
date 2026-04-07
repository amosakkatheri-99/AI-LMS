import { Routes, Route, Navigate } from "react-router-dom";
import { lazy, Suspense } from "react";
import { useAuth } from "../hooks/useAuth";
import ProtectedRoute from "./ProtectedRoutes";
import Loader from "../components/common/Loader";

// Lazy load pages
const Login = lazy(() => import("../pages/auth/Login"));
const Register = lazy(() => import("../pages/auth/Register"));
const Dashboard = lazy(() => import("../pages/dashboard/Dashboard"));
const Courses = lazy(() => import("../Pages/courses/Courses"));
const CourseDetails = lazy(() => import("../Pages/courses/CourseDetails"));
const CreateCourse = lazy(() => import("../Pages/courses/CreateCourse"));
const Enrollment = lazy(() => import("../pages/enrollment/Enrollment"));
const Assignments = lazy(() => import("../pages/assignments/Assignments"));
const CreateAssignment = lazy(() =>
  import("../pages/assignments/CreateAssignment")
);
const Submission = lazy(() => import("../pages/assignments/Submission"));
const Attendance = lazy(() => import("../pages/attendance/Attendance"));
const Analytics = lazy(() => import("../pages/analytics/Analytics"));
const Chatbot = lazy(() => import("../pages/chatbot/Chatbot"));
const Profile = lazy(() => import("../pages/profile/Profile"));
const Notifications = lazy(() =>
  import("../pages/notifications/Notifications")
);
const EditCourse = lazy(() => import("../Pages/courses/EditCourse"));

// NEW PAGES
const HelpPage = lazy(() => import("../pages/help/Help"));
const SettingsPage = lazy(() => import("../pages/settings/Settings"));
const InboxPage = lazy(() => import("../pages/inbox/Inbox"));

const AppRoutes = () => {
  const { isAuth, user } = useAuth();

  return (
    <Suspense fallback={<Loader />}>
      <Routes>
        {/* Public Routes */}
        <Route
          path="/login"
          element={isAuth() ? <Navigate to="/dashboard" /> : <Login />}
        />
        <Route
          path="/register"
          element={isAuth() ? <Navigate to="/dashboard" /> : <Register />}
        />

        {/* Protected Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* Course Routes */}
        <Route
          path="/courses"
          element={
            <ProtectedRoute>
              <Courses />
            </ProtectedRoute>
          }
        />
        <Route
          path="/courses/:id"
          element={
            <ProtectedRoute>
              <CourseDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/courses/create"
          element={
            <ProtectedRoute roles={["instructor", "admin"]}>
              <CreateCourse />
            </ProtectedRoute>
          }
        />
        <Route
          path="/courses/edit/:id"
          element={
            <ProtectedRoute roles={["instructor", "admin"]}>
              <CreateCourse />
            </ProtectedRoute>
          }
        />

        {/* Enrollment Routes */}
        <Route
          path="/enrollments"
          element={
            <ProtectedRoute>
              <Enrollment />
            </ProtectedRoute>
          }
        />

        {/* Assignment Routes */}
        <Route
          path="/assignments"
          element={
            <ProtectedRoute>
              <Assignments />
            </ProtectedRoute>
          }
        />
        <Route
          path="/assignments/create"
          element={
            <ProtectedRoute roles={["instructor", "admin"]}>
              <CreateAssignment />
            </ProtectedRoute>
          }
        />
        <Route
          path="/assignments/:id/submit"
          element={
            <ProtectedRoute roles={["student"]}>
              <Submission />
            </ProtectedRoute>
          }
        />

        {/* Attendance Routes */}
        <Route
          path="/attendance"
          element={
            <ProtectedRoute>
              <Attendance />
            </ProtectedRoute>
          }
        />

        {/* Analytics Routes */}
        <Route
          path="/analytics"
          element={
            <ProtectedRoute roles={["instructor", "admin"]}>
              <Analytics />
            </ProtectedRoute>
          }
        />

        {/* Chatbot Route */}
        <Route
          path="/chatbot"
          element={
            <ProtectedRoute>
              <Chatbot />
            </ProtectedRoute>
          }
        />

        {/* Profile Route */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />

        {/* Notifications Route */}
        <Route
          path="/notifications"
          element={
            <ProtectedRoute>
              <Notifications />
            </ProtectedRoute>
          }
        />

        {/* NEW ROUTES */}
        <Route
          path="/help"
          element={
            <ProtectedRoute>
              <HelpPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <SettingsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/inbox"
          element={
            <ProtectedRoute>
              <InboxPage />
            </ProtectedRoute>
          }
        />

        {/* Default Routes */}
        <Route
          path="/"
          element={<Navigate to={isAuth() ? "/dashboard" : "/login"} />}
        />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;
