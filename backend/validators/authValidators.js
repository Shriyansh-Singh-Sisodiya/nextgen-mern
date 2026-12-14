const { body } = require('express-validator');
const { PASSWORD_RULE_MESSAGE, isStrongPassword } = require('../utils/password');

exports.loginRules = [
  body('email').isString().withMessage('Email is required').bail().trim().toLowerCase().isEmail().withMessage('Enter a valid email address').isLength({ max: 254 }),
  body('password').isString().withMessage('Password is required').bail().notEmpty().withMessage('Password is required').isLength({ max: 128 }).withMessage('Password is too long'),
];

exports.profileRules = [
  body('name').isString().withMessage('Name is required').bail().trim().notEmpty().withMessage('Name is required').isLength({ max: 100 }).withMessage('Name must be 100 characters or fewer'),
];

exports.changePasswordRules = [
  body('currentPassword').isString().withMessage('Current password is required').bail().notEmpty().withMessage('Current password is required'),
  body('newPassword').isString().withMessage('New password is required').bail().custom(isStrongPassword).withMessage(PASSWORD_RULE_MESSAGE),
  body('confirmPassword').isString().withMessage('Please confirm the new password').bail().custom((v, { req }) => v === req.body.newPassword).withMessage('New password and confirmation do not match'),
];
