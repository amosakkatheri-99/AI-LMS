import { HTTP_STATUS } from "../utils/constants.js";
import { error } from "../utils/apiResponse.js";

export const roleMiddleware = (...roles) => {
  return (req, res, next) => {
    try {
      // Check if user exists (should be set by authMiddleware)
      if (!req.user) {
        console.log("Role check failed: No user in request");
        return error(res, "User not authenticated", HTTP_STATUS.UNAUTHORIZED);
      }

      console.log("User Role:", req.user.role);
      console.log("Allowed Roles:", roles);

      if (!roles.includes(req.user.role)) {
        console.log(
          `Role check failed: User role ${req.user.role} not in allowed roles ${roles}`
        );
        return error(
          res,
          `Access forbidden: ${req.user.role} role is not authorized for this action`,
          HTTP_STATUS.FORBIDDEN
        );
      }

      console.log(`Role check passed: ${req.user.role} is authorized`);
      next();
    } catch (err) {
      console.error("Role middleware error:", err.message);
      return error(res, "Role verification failed", HTTP_STATUS.FORBIDDEN);
    }
  };
};

// Convenience middleware for common roles
export const isStudent = roleMiddleware("student");
export const isInstructor = roleMiddleware("instructor");
export const isAdmin = roleMiddleware("admin");
export const isInstructorOrAdmin = roleMiddleware("instructor", "admin");
export const isStudentOrInstructor = roleMiddleware("student", "instructor");
