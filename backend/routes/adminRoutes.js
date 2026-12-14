const router = require('express').Router();
const c = require('../controllers/adminController');
const { protect, authorizeAdmin } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validationMiddleware');
const { listLoginRules } = require('../validators/enquiryValidators');

router.use(protect, authorizeAdmin);
router.get('/login-activity', listLoginRules, validate, c.getLoginActivity);

module.exports = router;
