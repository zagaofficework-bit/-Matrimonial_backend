const ApiError = require('../utils/ApiError');

// Usage: restrictTo('admin', 'super_admin')
function restrictTo(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      throw new ApiError(401, 'Login zaroori hai.', 'UNAUTHORIZED');
    }

    if (!allowedRoles.includes(req.user.role)) {
      throw new ApiError(403, 'Is kaam ke liye permission nahi hai.', 'FORBIDDEN');
    }

    next();
  };
}

module.exports = { restrictTo };