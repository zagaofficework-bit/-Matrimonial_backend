const ApiError = require('../utils/ApiError');

// Jab koi route match hi nahi hota (galat URL)
function notFound(req, res, next) {
  const err = new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`, 'NOT_FOUND');
  next(err);
}

// Ye har error ko yahan pakadta hai (4 arguments hone chahiye - Express isse pehchanta hai)
function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  const code = err.code || 'INTERNAL_ERROR';
  const details = err.details || [];

  // Unexpected (non-ApiError) failures were only ever visible in the
  // response body, never in the server terminal - making 500s impossible
  // to debug from the logs alone. Print the full error for anything that
  // isn't an expected, already-handled ApiError.
  if (!(err instanceof ApiError)) {
    console.error(`[error] ${req.method} ${req.originalUrl} ->`, err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    error: { code, details }
  });
}

module.exports = { notFound, errorHandler };