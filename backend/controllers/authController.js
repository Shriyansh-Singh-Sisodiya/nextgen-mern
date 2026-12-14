const bcrypt = require('bcryptjs');
const Admin = require('../models/Admin');
const LoginLog = require('../models/LoginLog');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { ok } = require('../utils/response');
const { startSession, clearSession } = require('../utils/token');

const GENERIC_LOGIN_ERROR = 'Invalid email or password';
// Compared when the e-mail is unknown so response time does not reveal which accounts exist.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12);

async function logAttempt(email, loginStatus, adminId) {
  try {
    await LoginLog.create({ email, loginStatus, ...(adminId ? { adminId } : {}) });
  } catch (e) {
    if (process.env.NODE_ENV !== 'test') console.error('Could not write login log:', e.message);
  }
}

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const admin = await Admin.findOne({ email }).select('+password');
  const passwordOk = await bcrypt.compare(password, admin ? admin.password : DUMMY_HASH);

  if (!admin || !passwordOk || !admin.isActive) {
    await logAttempt(email, 'Failed', admin && admin._id);
    throw new ApiError(401, GENERIC_LOGIN_ERROR);
  }

  await Admin.updateOne({ _id: admin._id }, { lastLogin: new Date() });
  await logAttempt(email, 'Success', admin._id);
  const fresh = await Admin.findById(admin._id);
  const csrfToken = startSession(res, fresh);
  return ok(res, { admin: fresh, csrfToken }, 'Login successful');
});

exports.me = (req, res) => ok(res, { admin: req.admin, csrfToken: req.csrfToken });

exports.logout = asyncHandler(async (req, res) => {
  await Admin.updateOne({ _id: req.admin._id }, { $inc: { tokenVersion: 1 } }); // server-side invalidation
  clearSession(res);
  return ok(res, null, 'Logged out');
});

exports.updateProfile = asyncHandler(async (req, res) => {
  req.admin.name = req.body.name; // only `name` is editable
  await req.admin.save();
  return ok(res, { admin: req.admin }, 'Profile updated');
});

exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const admin = await Admin.findById(req.admin._id).select('+password');
  if (!(await admin.comparePassword(currentPassword))) throw new ApiError(400, 'Current password is incorrect');
  if (currentPassword === newPassword) throw new ApiError(422, 'New password must be different from the current password');

  admin.password = newPassword; // hashed by the pre-save hook
  admin.tokenVersion += 1; // invalidates every existing session
  await admin.save();

  const csrfToken = startSession(res, admin); // keep the current browser signed in
  return ok(res, { csrfToken }, 'Password changed. Other sessions have been signed out.');
});
