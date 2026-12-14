const router = require('express').Router();
const c = require('../controllers/authController');
const { protect, authorizeAdmin } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validationMiddleware');
const { loginLimiter } = require('../middleware/rateLimiters');
const v = require('../validators/authValidators');

router.post('/login', loginLimiter, v.loginRules, validate, c.login);

router.use(protect, authorizeAdmin);
router.get('/me', c.me);
router.post('/logout', c.logout);
router.patch('/profile', v.profileRules, validate, c.updateProfile);
router.patch('/change-password', v.changePasswordRules, validate, c.changePassword);

module.exports = router;
