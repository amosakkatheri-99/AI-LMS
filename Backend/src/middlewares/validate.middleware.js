import { HTTP_STATUS } from "../utils/constants.js";

export const validate = (schema, source = "body") => {
  return (req, res, next) => {
    try {
      // Support for different validation libraries (zod, joi, etc.)
      let dataToValidate;

      switch (source) {
        case "body":
          dataToValidate = req.body;
          break;
        case "query":
          dataToValidate = req.query;
          break;
        case "params":
          dataToValidate = req.params;
          break;
        default:
          dataToValidate = req.body;
      }

      // Check if schema has parse method (zod)
      if (schema.parse) {
        schema.parse(dataToValidate);
      }
      // Check if schema has validate method (joi)
      else if (schema.validate) {
        const { error } = schema.validate(dataToValidate);
        if (error) {
          throw error;
        }
      }

      next();
    } catch (err) {
      console.log("Validation error:", err.message);

      // Format errors nicely
      const errors = [];

      if (err.errors) {
        // Zod errors
        err.errors.forEach((error) => {
          errors.push({
            field: error.path.join("."),
            message: error.message,
          });
        });
      } else if (err.details) {
        // Joi errors
        err.details.forEach((detail) => {
          errors.push({
            field: detail.path.join("."),
            message: detail.message,
          });
        });
      } else {
        // Generic error
        errors.push({
          field: "unknown",
          message: err.message,
        });
      }

      res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: "Validation failed",
        errors: errors,
        timestamp: new Date().toISOString(),
      });
    }
  };
};

// Convenience validators for different request parts
export const validateBody = (schema) => validate(schema, "body");
export const validateQuery = (schema) => validate(schema, "query");
export const validateParams = (schema) => validate(schema, "params");
