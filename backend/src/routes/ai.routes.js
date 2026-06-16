const router = require('express').Router();
const { getRecommendation } = require('../controllers/ai.controller');
const { protect, requirePremium } = require('../middleware/auth.middleware');
router.post('/recommend', protect, requirePremium, getRecommendation);
module.exports = router;
