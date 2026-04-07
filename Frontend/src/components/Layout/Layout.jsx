import { useState } from "react";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import { useAuth } from "../../hooks/useAuth";

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, loading } = useAuth();

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto border-4 border-blue-600 rounded-full border-t-transparent animate-spin"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-300">
            Loading dashboard...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="flex h-screen overflow-hidden">
        {/* Sidebar */}
        <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />

        {/* Main content area */}
        <div className="flex flex-col flex-1 overflow-hidden">
          {/* Navbar */}
          <Navbar toggleSidebar={toggleSidebar} isSidebarOpen={sidebarOpen} />

          {/* Page content */}
          <main className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-900">
            <div className="container px-4 py-8 mx-auto sm:px-6 lg:px-8">
              {/* Page header with breadcrumb could go here */}
              <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Welcome back, {user?.name?.split(" ")[0] || "User"}! 👋
                </h1>
                <p className="mt-1 text-gray-600 dark:text-gray-400">
                  Here's what's happening with your learning today.
                </p>
              </div>

              {/* Children content with animation */}
              <div className="animate-fadeIn">{children}</div>
            </div>
          </main>

          {/* Footer */}
          <footer className="py-4 bg-white border-t border-gray-200 dark:bg-gray-800 dark:border-gray-700">
            <div className="container px-4 mx-auto sm:px-6 lg:px-8">
              <p className="text-sm text-center text-gray-600 dark:text-gray-400">
                © {new Date().getFullYear()} AI-LMS. All rights reserved. Made
                with ❤️ for learning.
              </p>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
