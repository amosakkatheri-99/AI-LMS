import { useState, forwardRef, useId } from "react";
import { EyeIcon, EyeSlashIcon } from "@heroicons/react/24/outline";

const Input = forwardRef(
  (
    {
      label,
      type = "text",
      error,
      success,
      helperText,
      icon: Icon,
      fullWidth = true,
      className = "",
      id,
      required,
      disabled,
      onChange,
      onFocus,
      onBlur,
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false);
    const [focused, setFocused] = useState(false);
    const [touched, setTouched] = useState(false);

    // ✅ Use useId hook instead of Math.random()
    const generatedId = useId();
    const inputId = id || `input-${generatedId}`;

    const inputType = type === "password" && showPassword ? "text" : type;

    const handleFocus = (e) => {
      setFocused(true);
      onFocus?.(e);
    };

    const handleBlur = (e) => {
      setFocused(false);
      setTouched(true);
      onBlur?.(e);
    };

    const handleChange = (e) => {
      onChange?.(e);
    };

    const getBorderColor = () => {
      if (disabled) return "border-gray-200 dark:border-gray-700";
      if (error && touched) return "border-red-500 dark:border-red-500";
      if (success && touched) return "border-green-500 dark:border-green-500";
      if (focused) return "border-blue-500 dark:border-blue-400";
      return "border-gray-300 dark:border-gray-600";
    };

    const getRingColor = () => {
      if (error && touched) return "ring-red-500/20";
      if (success && touched) return "ring-green-500/20";
      if (focused) return "ring-blue-500/20";
      return "";
    };

    const getLabelColor = () => {
      if (disabled) return "text-gray-400 dark:text-gray-500";
      if (error && touched) return "text-red-600 dark:text-red-400";
      if (success && touched) return "text-green-600 dark:text-green-400";
      if (focused) return "text-blue-600 dark:text-blue-400";
      return "text-gray-700 dark:text-gray-300";
    };

    return (
      <div className={`${fullWidth ? "w-full" : ""} mb-4`}>
        {label && (
          <label
            htmlFor={inputId}
            className={`block mb-2 text-sm font-medium transition-colors duration-200 ${getLabelColor()}`}
          >
            {label}
            {required && <span className="ml-1 text-red-500">*</span>}
          </label>
        )}

        <div className="relative">
          {Icon && (
            <div className="absolute text-gray-400 -translate-y-1/2 left-3 top-1/2">
              <Icon className="w-5 h-5" />
            </div>
          )}

          <input
            ref={ref}
            id={inputId}
            type={inputType}
            disabled={disabled}
            required={required}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onChange={handleChange}
            className={`
            w-full px-4 py-2.5
            ${Icon ? "pl-10" : ""}
            ${type === "password" ? "pr-12" : ""}
            bg-white dark:bg-gray-800
            border-2 rounded-lg
            transition-all duration-200
            outline-none
            ${getBorderColor()}
            ${getRingColor()} ring-4
            ${disabled ? "opacity-50 cursor-not-allowed" : ""}
            ${
              error && touched
                ? "hover:border-red-500"
                : "hover:border-gray-400 dark:hover:border-gray-500"
            }
            ${focused ? "shadow-lg" : "shadow-sm"}
            dark:text-white
            ${className}
          `}
            {...props}
          />

          {type === "password" && (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute text-gray-400 transition-colors -translate-y-1/2 right-3 top-1/2 hover:text-gray-600 dark:hover:text-gray-300"
            >
              {showPassword ? (
                <EyeSlashIcon className="w-5 h-5" />
              ) : (
                <EyeIcon className="w-5 h-5" />
              )}
            </button>
          )}
        </div>

        {/* Helper Text or Error Message */}
        {(helperText || (error && touched)) && (
          <p
            className={`
          mt-2 text-sm transition-all duration-200
          ${
            error && touched
              ? "text-red-600 dark:text-red-400 animate-shake"
              : ""
          }
          ${success && touched ? "text-green-600 dark:text-green-400" : ""}
          ${!error && !success ? "text-gray-500 dark:text-gray-400" : ""}
        `}
          >
            {error && touched ? error : helperText}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

export default Input;
