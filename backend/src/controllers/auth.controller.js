const supabase = require('../utils/supabase');
const { signToken } = require('../middleware/auth.middleware');
const logger = require('../utils/logger');

const firebaseAuth = async (req, res, next) => {
  try {
    const fb = req.firebaseUser;

    // Check if user exists
    let { data: user } = await supabase
      .from('users')
      .select('*')
      .eq('firebase_uid', fb.uid)
      .single();

    const isNew = !user;

    if (isNew) {
      const { data: created, error } = await supabase
        .from('users')
        .insert({
          firebase_uid: fb.uid,
          name:         fb.name || fb.email.split('@')[0],
          email:        fb.email,
          photo_url:    fb.picture || null,
        })
        .select()
        .single();

      if (error) throw error;
      user = created;

      // Create free subscription
      await supabase.from('subscriptions').insert({ user_id: user.id, plan: 'free', status: 'active' });
      logger.info(`New user: ${user.email}`);
    } else {
      await supabase.from('users').update({ last_login: new Date().toISOString() }).eq('id', user.id);
    }

    const token = signToken(user.id);
    res.status(isNew ? 201 : 200).json({
      success: true,
      data: {
        user: sanitizeUser(user),
        token,
        isNew,
      },
    });
  } catch (err) {
    next(err);
  }
};

const getMe = async (req, res, next) => {
  try {
    const { data: sub } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', req.user.id)
      .single();

    res.json({ success: true, data: { user: sanitizeUser(req.user), subscription: sub } });
  } catch (err) {
    next(err);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const { name, phone } = req.body;
    const { data: user, error } = await supabase
      .from('users')
      .update({ name, phone })
      .eq('id', req.user.id)
      .select()
      .single();
    if (error) throw error;
    res.json({ success: true, data: { user: sanitizeUser(user) } });
  } catch (err) {
    next(err);
  }
};

function sanitizeUser(u) {
  return {
    id:                u.id,
    name:              u.name,
    email:             u.email,
    photoURL:          u.photo_url,
    subscriptionType:  u.subscription_type,
    isAdmin:           u.is_admin,
    createdAt:         u.created_at,
  };
}

module.exports = { firebaseAuth, getMe, updateProfile };
