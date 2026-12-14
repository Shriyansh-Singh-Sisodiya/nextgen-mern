const PASSWORD_RULE_MESSAGE =
  'Password must be 10-72 characters and include an uppercase letter, a lowercase letter and a number.';

const isStrongPassword = (p) =>
  typeof p === 'string' &&
  p.length >= 10 &&
  p.length <= 72 && // bcrypt only uses the first 72 bytes
  /[a-z]/.test(p) &&
  /[A-Z]/.test(p) &&
  /\d/.test(p);

module.exports = { PASSWORD_RULE_MESSAGE, isStrongPassword };
