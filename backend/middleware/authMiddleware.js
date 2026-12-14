const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { COOKIE_NAME, safeEqual } = require('../utils/token');

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

// Verifies JWT, account status, session validity (tokenVersion) and CSRF token.
const protect = asyncHandler(async (req, res, next) => {
  const token = req.cookies && req.cookies[COOKIE_NAME];
  if (!token) throw new ApiError(401, 'Authentication required');

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch (e) {
    throw new ApiError(401, 'Your session has expired. Please log in again.');
  }

  const admin = await Admin.findById(payload.sub);
  if (!admin || !admin.isActive || admin.tokenVersion !== payload.tv) {
    throw new ApiError(401, 'Your session is no longer valid. Please log in again.');
  }

  if (!SAFE_METHODS.has(req.method)) {
    const sent = req.get('x-csrf-token');
    if (!sent || !payload.csrf || !safeEqual(sent, payload.csrf)) throw new ApiError(403, 'Invalid CSRF token');
  }

  req.admin = admin;
  req.csrfToken = payload.csrf;
  next();
});

const authorizeAdmin = (req, res, next) =>
  req.admin && req.admin.role === 'admin' ? next() : next(new ApiError(403, 'You do not have access to this resource'));

module.exports = { protect, authorizeAdmin };
