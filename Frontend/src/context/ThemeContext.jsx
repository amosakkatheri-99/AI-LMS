import { createContext, useState, useEffect, useContext } from "react";

export const ThemeContext = createContext();

export default function ThemeProvider({ children }) {
  // Check localStorage for saved theme, default to system preference
  const getInitialTheme = () => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme) {
      return savedTheme === "dark";
    }
    // Check system preference
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  };

  const [dark, setDark] = useState(getInitialTheme);
  const [animations, setAnimations] = useState(true);
  const [primaryColor, setPrimaryColor] = useState("#6366f1"); // Default indigo

  // Apply theme to document
  useEffect(() => {
    if (dark) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }

    // Update meta theme-color for mobile browsers
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
      metaThemeColor.setAttribute("content", dark ? "#1f2937" : "#ffffff");
    }
  }, [dark]);

  // Apply primary color
  useEffect(() => {
    document.documentElement.style.setProperty("--primary-color", primaryColor);
    localStorage.setItem("primaryColor", primaryColor);
  }, [primaryColor]);

  // Toggle theme
  const toggleTheme = () => {
    setDark((prev) => !prev);
  };

  // Set theme directly
  const setTheme = (isDark) => {
    setDark(isDark);
  };

  // Toggle animations
  const toggleAnimations = () => {
    setAnimations((prev) => !prev);
  };

  // Theme colors
  const themeColors = {
    light: {
      background: "#ffffff",
      surface: "#f9fafb",
      text: "#111827",
      textSecondary: "#6b7280",
      border: "#e5e7eb",
      primary: primaryColor,
      success: "#10b981",
      warning: "#f59e0b",
      error: "#ef4444",
      info: "#3b82f6",
    },
    dark: {
      background: "#111827",
      surface: "#1f2937",
      text: "#f9fafb",
      textSecondary: "#9ca3af",
      border: "#374151",
      primary: primaryColor,
      success: "#10b981",
      warning: "#f59e0b",
      error: "#ef4444",
      info: "#3b82f6",
    },
  };

  // Get current theme colors
  const getColors = () => {
    return dark ? themeColors.dark : themeColors.light;
  };

  const value = {
    dark,
    setDark,
    toggleTheme,
    setTheme,
    animations,
    toggleAnimations,
    primaryColor,
    setPrimaryColor,
    getColors,
    themeColors,
    // CSS class helpers
    bgClass: dark ? "bg-gray-900" : "bg-white",
    textClass: dark ? "text-white" : "text-gray-900",
    cardClass: dark ? "bg-gray-800" : "bg-white",
    borderClass: dark ? "border-gray-700" : "border-gray-200",
  };

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

// Custom hook for using theme context
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};

// Higher-order component for themed components
export const withTheme = (Component) => {
  return (props) => {
    const theme = useTheme();
    return <Component {...props} theme={theme} />;
  };
};
