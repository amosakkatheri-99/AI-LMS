import toast from "react-hot-toast";

export const showToast = {
  success: (message, options = {}) => {
    toast.success(message, {
      duration: 3000,
      position: "top-right",
      icon: "🎉",
      style: {
        background: "#10b981",
        color: "#fff",
      },
      ...options,
    });
  },

  error: (message, options = {}) => {
    toast.error(message, {
      duration: 4000,
      position: "top-right",
      icon: "❌",
      style: {
        background: "#ef4444",
        color: "#fff",
      },
      ...options,
    });
  },

  info: (message, options = {}) => {
    toast(message, {
      duration: 3000,
      position: "top-right",
      icon: "ℹ️",
      style: {
        background: "#3b82f6",
        color: "#fff",
      },
      ...options,
    });
  },

  warning: (message, options = {}) => {
    toast(message, {
      duration: 3000,
      position: "top-right",
      icon: "⚠️",
      style: {
        background: "#f59e0b",
        color: "#fff",
      },
      ...options,
    });
  },

  loading: (message, options = {}) => {
    return toast.loading(message, {
      position: "top-right",
      style: {
        background: "#6b7280",
        color: "#fff",
      },
      ...options,
    });
  },

  dismiss: (toastId) => {
    toast.dismiss(toastId);
  },

  promise: async (promise, messages = {}) => {
    return toast.promise(
      promise,
      {
        loading: messages.loading || "Loading...",
        success: messages.success || "Success!",
        error: messages.error || "Error occurred",
      },
      {
        style: {
          minWidth: "250px",
        },
        success: {
          duration: 3000,
          icon: "🎉",
        },
        error: {
          duration: 4000,
          icon: "❌",
        },
      }
    );
  },
};
