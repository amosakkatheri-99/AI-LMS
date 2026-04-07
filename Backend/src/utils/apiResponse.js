import { HTTP_STATUS } from "./constants.js";

export const success = (
  res,
  data = null,
  message = "Success",
  statusCode = HTTP_STATUS.OK
) => {
  const response = {
    success: true,
    message,
    timestamp: new Date().toISOString(),
  };

  if (data !== null) {
    // Handle paginated data - check for both 'items' and 'courses'
    if (data.pagination) {
      response.pagination = data.pagination;
      // Check if data has 'items' (for paginatedSuccess) or 'courses' (for your getCourses)
      if (data.items) {
        response.data = data.items;
      } else if (data.courses) {
        response.data = data.courses;
      } else {
        response.data = data;
      }
    } else {
      // Regular data without pagination
      response.data = data;
    }
  }

  return res.status(statusCode).json(response);
};

export const error = (
  res,
  message = "Error",
  statusCode = HTTP_STATUS.SERVER_ERROR,
  errors = null
) => {
  const response = {
    success: false,
    message,
    timestamp: new Date().toISOString(),
  };

  if (errors) {
    response.errors = errors;
  }

  return res.status(statusCode).json(response);
};

export const paginatedSuccess = (
  res,
  items,
  total,
  page,
  limit,
  message = "Success"
) => {
  const totalPages = Math.ceil(total / limit);
  const hasNext = page < totalPages;
  const hasPrev = page > 1;

  return success(
    res,
    {
      items,
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasNext,
        hasPrev,
      },
    },
    message
  );
};

export const created = (
  res,
  data = null,
  message = "Resource created successfully"
) => {
  return success(res, data, message, HTTP_STATUS.CREATED);
};

export const noContent = (res) => {
  return res.status(HTTP_STATUS.NO_CONTENT).send();
};

export const badRequest = (res, message = "Bad request", errors = null) => {
  return error(res, message, HTTP_STATUS.BAD_REQUEST, errors);
};

export const unauthorized = (res, message = "Unauthorized access") => {
  return error(res, message, HTTP_STATUS.UNAUTHORIZED);
};

export const forbidden = (res, message = "Access forbidden") => {
  return error(res, message, HTTP_STATUS.FORBIDDEN);
};

export const notFound = (res, message = "Resource not found") => {
  return error(res, message, HTTP_STATUS.NOT_FOUND);
};

export const conflict = (res, message = "Resource conflict") => {
  return error(res, message, HTTP_STATUS.CONFLICT);
};
