const ApiError = require('../utils/ApiError');

function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(
        new ApiError(
          401,
          'Login zaroori hai.',
          'UNAUTHORIZED'
        )
      );
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new ApiError(
          403,
          'Aapko is action ki permission nahi hai.',
          'FORBIDDEN'
        )
      );
    }

    next();
  };
}

module.exports = {
  authorizeRoles
};