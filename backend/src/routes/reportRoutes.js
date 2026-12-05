const { Router } = require('express');
const { monthly, byCategory, budgetStatus } = require('../controllers/reportController');
const { requireAuth } = require('../middlewares/authMiddleware');
const { asyncHandler } = require('../utils/asyncHandler');

const router = Router();

router.use(requireAuth);
router.get('/monthly', asyncHandler(monthly));
router.get('/by-category', asyncHandler(byCategory));
router.get('/budget-status', asyncHandler(budgetStatus));

module.exports = router;
