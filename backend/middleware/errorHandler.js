const errorHandler = (err, req, res, next) => {
  console.error(`[Error] ${req.method} ${req.originalUrl}:`, err.message);

  // MongoDB duplicate key error (e.g., duplicate email)
  if (err.code === 11000) {
    return res.status(409).json({
      success: false,
      message: 'A student with this email address already exists.',
    });
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const errors = {};
    for (const [field, detail] of Object.entries(err.errors || {})) {
      errors[field] = detail.message;
    }
    return res.status(400).json({
      success: false,
      message: 'Validation failed.',
      errors,
    });
  }

  // Mongoose invalid ObjectId CastError
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid student ID format.',
    });
  }

  // MongoDB connection / network errors
  if (
    err.name === 'MongoNetworkError' ||
    err.name === 'MongooseServerSelectionError' ||
    err.code === 'ECONNREFUSED'
  ) {
    return res.status(503).json({
      success: false,
      message: 'Database service is temporarily unavailable. Please try again later.',
    });
  }

  const statusCode = err.statusCode || 500;
  const message =
    statusCode >= 500
      ? 'An unexpected server error occurred. Please try again later.'
      : err.message;

  res.status(statusCode).json({
    success: false,
    message,
    ...(err.errors ? { errors: err.errors } : {}),
  });
};

module.exports = errorHandler;
