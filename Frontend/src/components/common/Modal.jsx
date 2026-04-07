import { useEffect, useState } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import Button from "./Button";

export default function Modal({
  children,
  isOpen,
  onClose,
  title,
  size = "md",
  showCloseButton = true,
  closeOnClickOutside = true,
  closeOnEsc = true,
  footer,
  className = "",
  animation = "slideUp",
}) {
  const [isClosing, setIsClosing] = useState(false);

  // ✅ Move handleClose before useEffect that uses it
  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      onClose?.();
    }, 300);
  };

  useEffect(() => {
    const handleEsc = (e) => {
      if (closeOnEsc && e.key === "Escape") {
        handleClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEsc);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEsc);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, closeOnEsc]); // ✅ handleClose is now stable

  const handleBackdropClick = (e) => {
    if (closeOnClickOutside && e.target === e.currentTarget) {
      handleClose();
    }
  };

  if (!isOpen && !isClosing) return null;

  const sizes = {
    sm: "max-w-md",
    md: "max-w-lg",
    lg: "max-w-2xl",
    xl: "max-w-4xl",
    full: "max-w-[90vw] max-h-[90vh]",
  };

  // Animation classes without external CSS
  const animations = {
    fade: isClosing ? "opacity-0 scale-95" : "opacity-100 scale-100",
    slideUp: isClosing
      ? "opacity-0 translate-y-10"
      : "opacity-100 translate-y-0",
    slideDown: isClosing
      ? "opacity-0 -translate-y-10"
      : "opacity-100 translate-y-0",
    slideLeft: isClosing
      ? "opacity-0 translate-x-10"
      : "opacity-100 translate-x-0",
    slideRight: isClosing
      ? "opacity-0 -translate-x-10"
      : "opacity-100 translate-x-0",
    scale: isClosing ? "opacity-0 scale-95" : "opacity-100 scale-100",
    rotate: isClosing
      ? "opacity-0 rotate-12 scale-95"
      : "opacity-100 rotate-0 scale-100",
  };

  return (
    <div
      className={`
        fixed inset-0 z-50 flex items-center justify-center
        transition-all duration-300
        ${isClosing ? "bg-opacity-0" : "bg-opacity-50"}
        bg-black
      `}
      onClick={handleBackdropClick}
    >
      <div
        className={`
          bg-white dark:bg-gray-800 rounded-xl shadow-2xl
          w-full ${sizes[size]} mx-4
          transform transition-all duration-300 ease-out
          ${animations[animation] || animations.fade}
          ${className}
        `}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          {title && (
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              {title}
            </h2>
          )}

          {showCloseButton && (
            <button
              onClick={handleClose}
              className="p-2 transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 group"
            >
              <XMarkIcon className="w-5 h-5 text-gray-500 transition-transform duration-200 dark:text-gray-400 group-hover:rotate-90" />
            </button>
          )}
        </div>

        {/* Content */}
        <div className="p-6 max-h-[calc(90vh-200px)] overflow-y-auto">
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div className="flex justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700">
            {footer}
          </div>
        )}

        {/* Default footer if no footer provided but close button exists */}
        {!footer && showCloseButton && (
          <div className="flex justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700">
            <Button variant="outline" onClick={handleClose}>
              Close
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

// Confirmation Modal Component
export const ConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirm Action",
  message = "Are you sure you want to proceed?",
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "danger",
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            {cancelText}
          </Button>
          <Button variant={variant} onClick={onConfirm}>
            {confirmText}
          </Button>
        </>
      }
    >
      <p className="text-gray-600 dark:text-gray-300">{message}</p>
    </Modal>
  );
};

// Success Modal Component
export const SuccessModal = ({
  isOpen,
  onClose,
  title = "Success",
  message,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      <div className="py-4 text-center">
        <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 bg-green-100 rounded-full dark:bg-green-900">
          <svg
            className="w-8 h-8 text-green-600 dark:text-green-300"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
        <p className="text-gray-600 dark:text-gray-300">{message}</p>
      </div>
    </Modal>
  );
};

// Error Modal Component
export const ErrorModal = ({ isOpen, onClose, title = "Error", message }) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      <div className="py-4 text-center">
        <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full dark:bg-red-900">
          <svg
            className="w-8 h-8 text-red-600 dark:text-red-300"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </div>
        <p className="text-gray-600 dark:text-gray-300">{message}</p>
      </div>
    </Modal>
  );
};
