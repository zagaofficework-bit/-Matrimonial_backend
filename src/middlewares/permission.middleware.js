const ApiError = require('../utils/ApiError');

// Multi-Admin RBAC: super_admin AND admin have full access by default (this
// matches how the app already behaved before RBAC was added, so existing
// admin accounts don't suddenly lose access). Only 'moderator' - a new,
// lower-privilege staff tier - is restricted to its assigned permissions
// array. Give a moderator only the permissions they need for their job.
// Usage: requirePermission('users:manage')
function requirePermission(...requiredPermissions) {
  return (req, res, next) => {
    if (!req.user) {
      throw new ApiError(401, 'Login required.', 'UNAUTHORIZED');
    }

    if (req.user.role === 'super_admin' || req.user.role === 'admin') {
      return next();
    }

    const userPermissions = req.user.permissions || [];
    const hasPermission = requiredPermissions.some((p) => userPermissions.includes(p));

    if (!hasPermission) {
      throw new ApiError(
        403,
        'You do not have the required permission for this action.',
        'PERMISSION_DENIED'
      );
    }

    next();
  };
}

module.exports = { requirePermission };