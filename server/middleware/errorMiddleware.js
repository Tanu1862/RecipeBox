const errorHandler = (error, _req, res, _next) => {
  let statusCode = error.statusCode || 500;
  let message = error.message || "Internal server error";
  let errors = error.errors || [];

  if (error.name === "ValidationError") {
    statusCode = 422;
    message = "Validation failed";
    errors = Object.values(error.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }));
  } else if (error.code === 11000) {
    const field = Object.keys(error.keyValue || {})[0] || "field";
    statusCode = 409;
    message = `${field[0].toUpperCase() + field.slice(1)} is already in use`;
    errors = [{ field, message }];
  } else if (error.name === "CastError") {
    statusCode = 400;
    message = "Invalid resource identifier";
  } else if (error.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid authentication token";
  } else if (error.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Authentication token has expired";
  }

  const body = { success: false, message, errors };
  if (process.env.NODE_ENV !== "production") body.stack = error.stack;
  res.status(statusCode).json(body);
};

export default errorHandler;
