const router = require('express').Router();
const { firebaseAuth, getMe, updateProfile } = require('../controllers/auth.controller');
const { verifyFirebaseToken, protect } = require('../middleware/auth.middleware');
router.post('/firebase', verifyFirebaseToken, firebaseAuth);
router.get('/me',        protect, getMe);
router.patch('/profile', protect, updateProfile);
module.exports = router;
