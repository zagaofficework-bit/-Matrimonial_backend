const ApiError = require('../utils/ApiError');

// Usage: restrictTo('admin', 'super_admin')
function restrictTo(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      throw new ApiError(401, 'Login required.', 'UNAUTHORIZED');
    }

    if (!allowedRoles.includes(req.user.role)) {
      throw new ApiError(403, 'You do not have permission for this action.', 'FORBIDDEN');
    }

    next();
  };
}

module.exports = { restrictTo };