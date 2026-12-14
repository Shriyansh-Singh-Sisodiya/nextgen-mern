const { rateLimit } = require('express-rate-limit');

const make = (windowMs, max, message, extra = {}) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    skip: () => process.env.NODE_ENV === 'test',
    handler: (req, res) => res.status(429).json({ success: false, message }),
    ...extra,
  });

module.exports = {
  apiLimiter: make(15 * 60 * 1000, 600, 'Too many requests. Please slow down.'),
  loginLimiter: make(15 * 60 * 1000, 10, 'Too many login attempts. Please try again in 15 minutes.', {
    skipSuccessfulRequests: true,
  }),
  enquiryLimiter: make(60 * 60 * 1000, 10, 'Too many enquiries from this connection. Please try again later.'),
};
