const { Router } = require('express');
const { list } = require('../controllers/categoryController');
const { requireAuth } = require('../middlewares/authMiddleware');
const { asyncHandler } = require('../utils/asyncHandler');

const router = Router();

router.use(requireAuth);
router.get('/', asyncHandler(list));

module.exports = router;
