const router = require('express').Router();
const c = require('../controllers/dashboardController');
const { protect, authorizeAdmin } = require('../middleware/authMiddleware');

router.use(protect, authorizeAdmin);
router.get('/stats', c.getStats);
router.get('/trends', c.getTrends);
router.get('/recent', c.getRecent);

module.exports = router;
