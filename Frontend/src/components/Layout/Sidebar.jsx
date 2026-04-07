import { Link, useLocation } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import {
  HomeIcon,
  BookOpenIcon,
  ClipboardDocumentListIcon,
  CalendarIcon,
  ChartBarIcon,
  ChatBubbleLeftRightIcon,
  UserGroupIcon,
  Cog6ToothIcon,
  ChevronDoubleLeftIcon,
  ChevronDoubleRightIcon,
} from "@heroicons/react/24/outline";

export default function Sidebar({ isOpen, toggleSidebar }) {
  const location = useLocation();
  const { user } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  const isActive = (path) => location.pathname === path;

  const menuItems = [
    {
      path: "/dashboard",
      icon: HomeIcon,
      label: "Dashboard",
      roles: ["student", "instructor", "admin"],
    },
    {
      path: "/courses",
      icon: BookOpenIcon,
      label: "Courses",
      roles: ["student", "instructor", "admin"],
    },
    {
      path: "/assignments",
      icon: ClipboardDocumentListIcon,
      label: "Assignments",
      roles: ["student", "instructor", "admin"],
    },
    {
      path: "/attendance",
      icon: CalendarIcon,
      label: "Attendance",
      roles: ["student", "instructor", "admin"],
    },
    {
      path: "/analytics",
      icon: ChartBarIcon,
      label: "Analytics",
      roles: ["instructor", "admin"],
    },
    {
      path: "/chatbot",
      icon: ChatBubbleLeftRightIcon,
      label: "AI Chatbot",
      roles: ["student", "instructor", "admin"],
    },
  ];

  const bottomMenuItems = [
    { path: "/users", icon: UserGroupIcon, label: "Users", roles: ["admin"] },
    {
      path: "/settings",
      icon: Cog6ToothIcon,
      label: "Settings",
      roles: ["student", "instructor", "admin"],
    },
  ];

  const filteredMenuItems = menuItems.filter((item) =>
    item.roles.includes(user?.role)
  );

  const filteredBottomItems = bottomMenuItems.filter((item) =>
    item.roles.includes(user?.role)
  );

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black bg-opacity-50 lg:hidden animate-fadeIn"
          onClick={toggleSidebar}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-40
          bg-linear-to-b from-gray-900 to-gray-800 dark:from-gray-900 dark:to-gray-800
          text-white transition-all duration-300 ease-in-out
          ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
          ${collapsed ? "w-20" : "w-64"}
          flex flex-col
        `}
        aria-label="Sidebar navigation"
      >
        {/* Logo area */}
        <div
          className={`
          flex items-center justify-between h-16 px-4 border-b border-gray-700
          ${collapsed ? "justify-center" : ""}
        `}
        >
          {!collapsed && (
            <Link to="/" className="flex items-center gap-2 group">
              <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-linear-to-br from-blue-500 to-indigo-600">
                <span className="text-lg font-bold text-white">AI</span>
              </div>
              <span className="text-xl font-bold text-transparent bg-linear-to-r from-blue-400 to-indigo-400 bg-clip-text">
                LMS
              </span>
            </Link>
          )}

          {collapsed && (
            <Link
              to="/"
              className="flex items-center justify-center w-8 h-8 rounded-lg bg-linear-to-br from-blue-500 to-indigo-600"
            >
              <span className="text-lg font-bold text-white">AI</span>
            </Link>
          )}

          {/* Collapse button - desktop only */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden p-1 transition-colors rounded-lg lg:block hover:bg-gray-700"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <ChevronDoubleRightIcon className="w-5 h-5" />
            ) : (
              <ChevronDoubleLeftIcon className="w-5 h-5" />
            )}
          </button>
        </div>

        {/* Navigation items */}
        <nav className="flex-1 px-3 py-6 overflow-y-auto">
          <ul className="space-y-2">
            {filteredMenuItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);

              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    onClick={() => {
                      if (window.innerWidth < 1024) toggleSidebar();
                    }}
                    className={`
                      flex items-center gap-3 px-3 py-2.5 rounded-lg
                      transition-all duration-200 group relative
                      ${
                        active
                          ? "bg-linear-to-r from-blue-600 to-indigo-600 text-white shadow-lg"
                          : "text-gray-300 hover:bg-gray-700 hover:text-white"
                      }
                      ${collapsed ? "justify-center" : ""}
                    `}
                    aria-current={active ? "page" : undefined}
                  >
                    <Icon
                      className={`w-5 h-5 ${active ? "animate-pulse" : ""}`}
                      aria-hidden="true"
                    />
                    {!collapsed && <span>{item.label}</span>}

                    {/* Tooltip for collapsed mode */}
                    {collapsed && (
                      <span className="absolute z-50 px-2 py-1 ml-2 text-sm text-white transition-opacity bg-gray-900 rounded opacity-0 left-full group-hover:opacity-100 whitespace-nowrap">
                        {item.label}
                      </span>
                    )}

                    {/* Active indicator */}
                    {active && !collapsed && (
                      <div
                        className="absolute right-0 w-1 h-8 bg-white rounded-l-full"
                        aria-hidden="true"
                      ></div>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Bottom section */}
        <div className="p-3 border-t border-gray-700">
          <ul className="space-y-2">
            {filteredBottomItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);

              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    onClick={() => {
                      if (window.innerWidth < 1024) toggleSidebar();
                    }}
                    className={`
                      flex items-center gap-3 px-3 py-2.5 rounded-lg
                      transition-all duration-200 group relative
                      ${
                        active
                          ? "bg-linear-to-r from-blue-600 to-indigo-600 text-white shadow-lg"
                          : "text-gray-300 hover:bg-gray-700 hover:text-white"
                      }
                      ${collapsed ? "justify-center" : ""}
                    `}
                    aria-current={active ? "page" : undefined}
                  >
                    <Icon className="w-5 h-5" aria-hidden="true" />
                    {!collapsed && <span>{item.label}</span>}

                    {/* Tooltip for collapsed mode */}
                    {collapsed && (
                      <span className="absolute z-50 px-2 py-1 ml-2 text-sm text-white transition-opacity bg-gray-900 rounded opacity-0 left-full group-hover:opacity-100 whitespace-nowrap">
                        {item.label}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* User info for collapsed mode */}
          {collapsed && user && (
            <div className="pt-4 mt-4 border-t border-gray-700">
              <div className="flex justify-center">
                <div className="flex items-center justify-center w-10 h-10 font-semibold text-white rounded-lg bg-linear-to-br from-blue-500 to-indigo-600">
                  {user.name
                    ?.split(" ")
                    .map((n) => n[0])
                    .join("")
                    .toUpperCase()
                    .slice(0, 2) || "U"}
                </div>
              </div>
            </div>
          )}

          {!collapsed && user && (
            <div className="pt-4 mt-4 border-t border-gray-700">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-10 h-10 font-semibold text-white rounded-lg bg-linear-to-br from-blue-500 to-indigo-600">
                  {user.name
                    ?.split(" ")
                    .map((n) => n[0])
                    .join("")
                    .toUpperCase()
                    .slice(0, 2) || "U"}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">
                    {user.name || "User"}
                  </p>
                  <p className="text-xs text-gray-400 capitalize truncate">
                    {user.role || "student"}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
