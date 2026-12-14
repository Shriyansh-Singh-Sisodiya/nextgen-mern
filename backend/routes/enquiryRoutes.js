const router = require('express').Router();
const c = require('../controllers/enquiryController');
const { protect, authorizeAdmin } = require('../middleware/authMiddleware');
const { validate, checkObjectId } = require('../middleware/validationMiddleware');
const { enquiryLimiter } = require('../middleware/rateLimiters');
const v = require('../validators/enquiryValidators');

// Public
router.post('/', enquiryLimiter, v.createEnquiryRules, validate, c.createEnquiry);

// Admin only
router.use(protect, authorizeAdmin);
router.get('/', v.listEnquiryRules, validate, c.getEnquiries);
router.get('/export', v.listEnquiryRules, validate, c.exportEnquiries); // must stay before /:id
router.get('/:id', checkObjectId, c.getEnquiry);
router.patch('/:id', checkObjectId, v.updateEnquiryRules, validate, c.updateEnquiry);
router.delete('/:id', checkObjectId, c.deleteEnquiry);

module.exports = router;
