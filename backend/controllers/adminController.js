const LoginLog = require('../models/LoginLog');
const asyncHandler = require('../utils/asyncHandler');
const { ok } = require('../utils/response');

exports.getLoginActivity = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = [10, 25, 50].includes(parseInt(req.query.limit, 10)) ? parseInt(req.query.limit, 10) : 10;
  const filter = {};
  if (req.query.status === 'Success' || req.query.status === 'Failed') filter.loginStatus = req.query.status;
  const [items, total] = await Promise.all([
    LoginLog.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).select('email loginStatus createdAt').lean(),
    LoginLog.countDocuments(filter),
  ]);
  return ok(res, { items, pagination: { page, limit, total, totalPages: Math.max(Math.ceil(total / limit), 1) } });
});
