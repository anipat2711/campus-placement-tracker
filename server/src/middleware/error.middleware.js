// Centralized error handler. Express 5 forwards async errors here automatically.
export function errorHandler(err, req, res, next) {
  if (process.env.NODE_ENV === 'development') {
    console.error(err);
  }

  // Mongoose validation error → collect each field message.
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  // Mongoose bad ObjectId / cast failure.
  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid resource ID' });
  }

  // Duplicate key (e.g. email already exists).
  if (err.code === 11000) {
    return res.status(409).json({ success: false, message: 'Email already registered' });
  }

  // JWT errors.
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ success: false, message: 'Token expired' });
  }

  return res.status(500).json({
    success: false,
    message: err.message || 'Internal server error',
  });
}
