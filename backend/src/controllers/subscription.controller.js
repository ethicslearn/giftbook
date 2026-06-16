const { Subscription } = require('../models');

const getSubscription = async (req, res, next) => {
  try {
    const sub = await Subscription.findOne({ userId: req.user._id });
    res.json({ success: true, data: { subscription: sub } });
  } catch (err) { next(err); }
};

// Razorpay not yet configured — returns "coming soon" response
const createOrder = async (req, res) => {
  res.status(503).json({
    success: false,
    comingSoon: true,
    message: 'Online payments coming soon! Contact us to upgrade manually.',
  });
};

const verifyPayment = async (req, res) => {
  res.status(503).json({ success: false, comingSoon: true, message: 'Payments coming soon.' });
};

const cancelSubscription = async (req, res, next) => {
  try {
    await Subscription.findOneAndUpdate({ userId: req.user._id }, { autoRenew: false });
    res.json({ success: true, message: 'Auto-renewal cancelled.' });
  } catch (err) { next(err); }
};

module.exports = { getSubscription, createOrder, verifyPayment, cancelSubscription };
