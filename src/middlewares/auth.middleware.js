const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { verifyAccessToken } = require('../services/token.service');

// jwt.verify() plain JS errors throw karta hai (TokenExpiredError,
// JsonWebTokenError), ApiError nahi - isliye error handler inhe pehle
// 500 bhej raha tha. Ab yahin pe inhe proper 401 ApiError me convert
// karte hain taaki frontend interceptor 401 dekh ke login pe redirect kare.
function toAuthError(err) {
  if (err.name === 'TokenExpiredError') {
    return new ApiError(401, 'Session expire ho gaya. Dobara login karo.', 'TOKEN_EXPIRED');
  }
  if (err.name === 'JsonWebTokenError') {
    return new ApiError(401, 'Invalid token.', 'INVALID_TOKEN');
  }
  return err;
}

const protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  const [scheme, token] = authHeader.split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw new ApiError(401, 'Login zaroori hai. Token nahi mila.', 'UNAUTHORIZED');
  }

  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch (err) {
    throw toAuthError(err);
  }

  const user = await User.findById(payload.sub);
  if (!user) {
    throw new ApiError(401, 'User exist nahi karta.', 'USER_NOT_FOUND');
  }

  req.user = user;
  next();
});

const optionalAuth = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  const [scheme, token] = authHeader.split(' ');

  if (scheme === 'Bearer' && token) {
    try {
      const payload = verifyAccessToken(token);
      const user = await User.findById(payload.sub);
      if (user) {
        req.user = user;
      }
    } catch (err) {
      // Token galat/expired hai to bhi ignore karo
    }
  }

  next();
});

module.exports = { protect, optionalAuth };