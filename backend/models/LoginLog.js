const mongoose = require('mongoose');
const { LOGIN_STATUSES } = require('../utils/constants');

const days = Number(process.env.LOGIN_LOG_RETENTION_DAYS) > 0 ? Number(process.env.LOGIN_LOG_RETENTION_DAYS) : 90;

// Only the submitted e-mail and the outcome are stored: never passwords or tokens.
const loginLogSchema = new mongoose.Schema(
  {
    adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
    email: { type: String, trim: true, lowercase: true, maxlength: 254 },
    loginStatus: { type: String, enum: LOGIN_STATUSES, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// TTL index: MongoDB removes logs older than the retention period automatically.
loginLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: days * 86400 });
loginLogSchema.index({ loginStatus: 1, createdAt: -1 });

module.exports = mongoose.model('LoginLog', loginLogSchema);
