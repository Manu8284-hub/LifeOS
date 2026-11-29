export const errorHandler = (err, req, res, next) => {
  // Detailed logging for debugging
  if (process.env.NODE_ENV !== 'test') {
    console.error('[LifeOS Error]', err);
  }

  // Handle Mongoose Validation Error
  if (err.name === 'ValidationError') {
    const errors = Object.keys(err.errors || {}).map((field) => ({
      field,
      message: err.errors[field].message,
    }));
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  // Handle Mongoose CastError (e.g. invalid ObjectId)
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid format for field: ${err.path}`,
    });
  }

  // Handle MongoDB Duplicate Key (Code 11000)
  if (err.code === 11000) {
    const duplicateFields = Object.keys(err.keyValue || {});
    return res.status(409).json({
      success: false,
      message: `Duplicate field value entered: ${duplicateFields.join(', ')}.`,
      fields: duplicateFields,
    });
  }

  // Handle JWT Errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      message: 'Invalid authorization token.',
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      message: 'Authorization token expired.',
    });
  }

  const status = err.statusCode || 500;
  const message = err.message || 'Internal server error';

  return res.status(status).json({
    success: false,
    message,
  });
};
