import { useState, useEffect } from "react";

export default function Loader({
  fullScreen = false,
  size = "md",
  text = "Loading...",
}) {
  const [dots, setDots] = useState("");

  // Animated dots effect
  useEffect(() => {
    const interval = setInterval(() => {
      setDots((prev) => (prev.length >= 3 ? "" : prev + "."));
    }, 500);
    return () => clearInterval(interval);
  }, []);

  const sizes = {
    sm: "w-6 h-6 border-2",
    md: "w-10 h-10 border-3",
    lg: "w-16 h-16 border-4",
    xl: "w-24 h-24 border-4",
  };

  const containerClass = fullScreen
    ? "fixed inset-0 flex items-center justify-center bg-white bg-opacity-90 dark:bg-gray-900 dark:bg-opacity-90 z-50"
    : "flex items-center justify-center p-10";

  return (
    <div className={containerClass}>
      <div className="text-center">
        <div className="relative inline-flex">
          {/* Outer spinning circle */}
          <div
            className={`${sizes[size]} border-gray-200 dark:border-gray-700 border-t-blue-600 dark:border-t-blue-400 rounded-full animate-spin`}
          ></div>

          {/* Inner pulse circle */}
          <div
            className={`absolute inset-0 ${sizes[size]} border-2 border-blue-600 dark:border-blue-400 rounded-full animate-ping opacity-20`}
          ></div>
        </div>

        {text && (
          <p className="mt-4 font-medium text-gray-600 dark:text-gray-300">
            {text}
            <span className="inline-block w-8 text-left">{dots}</span>
          </p>
        )}
      </div>
    </div>
  );
}

// Alternative spinner styles
export const Spinner = ({ color = "blue", size = "md" }) => {
  const colors = {
    blue: "border-blue-600",
    red: "border-red-600",
    green: "border-green-600",
    yellow: "border-yellow-600",
    purple: "border-purple-600",
    indigo: "border-indigo-600",
  };

  const sizes = {
    sm: "w-4 h-4 border-2",
    md: "w-6 h-6 border-2",
    lg: "w-8 h-8 border-3",
  };

  return (
    <div
      className={`${sizes[size]} ${colors[color]} border-t-transparent rounded-full animate-spin`}
    ></div>
  );
};
