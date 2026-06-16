const router = require('express').Router();
const { getSubscription, createOrder, verifyPayment, cancelSubscription } = require('../controllers/subscription.controller');
const { protect } = require('../middleware/auth.middleware');
router.use(protect);
router.get('/',         getSubscription);
router.post('/order',   createOrder);
router.post('/verify',  verifyPayment);
router.post('/cancel',  cancelSubscription);
module.exports = router;
