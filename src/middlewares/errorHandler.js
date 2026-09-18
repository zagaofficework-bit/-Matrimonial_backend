const ApiError = require('../utils/ApiError');

// When no route matches at all (invalid URL)
function notFound(req, res, next) {
  const err = new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`, 'NOT_FOUND');
  next(err);
}

// This catches every error here (needs 4 arguments - that's how Express recognizes it)
function errorHandler(err, req, res, next) {
  console.error('[ERROR]', err); // DEBUG - temporary, baad me hata denge

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  const code = err.code || 'INTERNAL_ERROR';
  const details = err.details || [];

  res.status(statusCode).json({
    success: false,
    message,
    error: { code, details }
  });
}

module.exports = { notFound, errorHandler };