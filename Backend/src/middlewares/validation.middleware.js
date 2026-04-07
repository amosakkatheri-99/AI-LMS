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

      // Parse and transform data
      const parsedData = { ...dataToValidate };

      // List of fields that should be arrays
      const arrayFields = [
        "learningObjectives",
        "prerequisites",
        "tags",
        "youtubeVideoIds",
      ];

      // Handle boolean fields
      const booleanFields = ["isPublished"];

      booleanFields.forEach((field) => {
        if (parsedData[field] !== undefined) {
          if (parsedData[field] === "true" || parsedData[field] === "1") {
            parsedData[field] = true;
          } else if (
            parsedData[field] === "false" ||
            parsedData[field] === "0"
          ) {
            parsedData[field] = false;
          }
        }
      });

      // Handle array fields
      arrayFields.forEach((field) => {
        if (parsedData[field] && typeof parsedData[field] === "string") {
          try {
            // Try to parse as JSON first
            parsedData[field] = JSON.parse(parsedData[field]);
          } catch (e) {
            // If JSON parsing fails, split by commas
            if (parsedData[field].includes(",")) {
              parsedData[field] = parsedData[field]
                .split(",")
                .map((item) => item.trim());
            } else {
              // Single value as array
              parsedData[field] = [parsedData[field].trim()];
            }
          }
        }
      });

      // Handle number fields
      const numberFields = ["price"];
      numberFields.forEach((field) => {
        if (parsedData[field] && typeof parsedData[field] === "string") {
          const num = parseFloat(parsedData[field]);
          if (!isNaN(num)) {
            parsedData[field] = num;
          }
        }
      });

      // Check if schema has parse method (zod)
      if (schema.parse) {
        schema.parse(parsedData);
      }
      // Check if schema has validate method (joi)
      else if (schema.validate) {
        const { error } = schema.validate(parsedData);
        if (error) {
          throw error;
        }
      }

      // Replace req.body with parsed data
      req.body = parsedData;
      next();
    } catch (err) {
      console.log(
        "Validation error:",
        JSON.stringify(err.errors || err.message, null, 2)
      );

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
