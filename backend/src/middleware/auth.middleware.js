const admin = require('firebase-admin');
const jwt   = require('jsonwebtoken');
const supabase = require('../utils/supabase');
const logger = require('../utils/logger');

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId:   process.env.FIREBASE_PROJECT_ID,
      privateKey:  (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    }),
  });
}

const verifyFirebaseToken = async (req, res, next) => {
  try {
    const { idToken } = req.body;
    if (!idToken) return res.status(401).json({ success: false, message: 'Firebase ID token required' });
    req.firebaseUser = await admin.auth().verifyIdToken(idToken);
    next();
  } catch (err) {
    logger.error('Firebase verify failed: ' + err.message);
    return res.status(401).json({ success: false, message: 'Invalid or expired Firebase token' });
  }
};

const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Not authenticated. Please log in.' });
    }
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', decoded.id)
      .single();

    if (error || !user) return res.status(401).json({ success: false, message: 'User not found' });
    if (user.is_banned) return res.status(403).json({ success: false, message: 'Account suspended' });
    req.user = user;
    next();
  } catch (err) {
    const msg = err.name === 'TokenExpiredError' ? 'Session expired. Please log in again.' : 'Invalid token';
    return res.status(401).json({ success: false, message: msg });
  }
};

const requirePremium = (req, res, next) => {
  if (req.user.subscription_type !== 'premium') {
    return res.status(403).json({
      success: false,
      message: 'This feature requires a Premium subscription (₹999/year)',
      upgradeRequired: true,
    });
  }
  next();
};

const requireAdmin = (req, res, next) => {
  if (!req.user.is_admin) {
    return res.status(403).json({ success: false, message: 'Admin access required' });
  }
  next();
};

const checkEventLimit = async (req, res, next) => {
  if (req.user.subscription_type === 'premium') return next();
  const { count } = await supabase
    .from('events')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', req.user.id)
    .eq('is_archived', false);
  if (count >= 3) {
    return res.status(403).json({
      success: false,
      message: 'Free plan limit: 3 events. Upgrade to Premium for unlimited.',
      upgradeRequired: true,
      currentCount: count,
    });
  }
  next();
};

const signToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

module.exports = { verifyFirebaseToken, protect, requirePremium, requireAdmin, checkEventLimit, signToken };
