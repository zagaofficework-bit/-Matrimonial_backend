const ApiError = require('../utils/ApiError');

function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(
        new ApiError(
          401,
          'Login required.',
          'UNAUTHORIZED'
        )
      );
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new ApiError(
          403,
          'You do not have permission for this action.',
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