const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const COOKIE_NAME = 'nextgen_token';

function newCsrfToken() {
  return crypto.randomBytes(24).toString('hex');
}

function signToken(admin, csrf) {
  return jwt.sign({ sub: admin.id, tv: admin.tokenVersion, csrf }, process.env.JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: process.env.JWT_EXPIRES_IN || '8h',
  });
}

function cookieOptions(maxAge) {
  const isProd = process.env.NODE_ENV === 'production';
  const sameSite = (process.env.COOKIE_SAMESITE || 'lax').toLowerCase();
  return {
    httpOnly: true,
    secure: isProd || sameSite === 'none',
    sameSite,
    path: '/',
    maxAge,
  };
}

/** Creates a session token, sets the HTTP-only cookie and returns the CSRF token for the client. */
function startSession(res, admin) {
  const csrf = newCsrfToken();
  const token = signToken(admin, csrf);
  const { exp } = jwt.decode(token);
  res.cookie(COOKIE_NAME, token, cookieOptions(exp * 1000 - Date.now()));
  return csrf;
}

function clearSession(res) {
  const { maxAge, ...opts } = cookieOptions();
  res.clearCookie(COOKIE_NAME, opts);
}

function safeEqual(a, b) {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

module.exports = { COOKIE_NAME, startSession, clearSession, safeEqual };
