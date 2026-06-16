const supabase = require('../utils/supabase');

const getStats = async (req, res, next) => {
  try {
    const [{ count: totalUsers }, { count: premiumUsers }, { count: totalEvents }, { count: totalGifts }] =
      await Promise.all([
        supabase.from('users').select('*', { count: 'exact', head: true }),
        supabase.from('users').select('*', { count: 'exact', head: true }).eq('subscription_type', 'premium'),
        supabase.from('events').select('*', { count: 'exact', head: true }),
        supabase.from('gifts').select('*', { count: 'exact', head: true }),
      ]);

    const { data: revData } = await supabase
      .from('subscriptions').select('amount').eq('plan', 'premium').eq('status', 'active');
    const totalRevenue = (revData || []).reduce((s, r) => s + Number(r.amount), 0);

    res.json({ success: true, data: { totalUsers, premiumUsers, freeUsers: totalUsers - premiumUsers, totalEvents, totalGifts, totalRevenue } });
  } catch (err) { next(err); }
};

const getUsers = async (req, res, next) => {
  try {
    const { search, plan, page = 1, limit = 30 } = req.query;
    const from = (Number(page) - 1) * Number(limit);
    const to   = from + Number(limit) - 1;

    let query = supabase
      .from('users')
      .select('id,name,email,photo_url,subscription_type,is_admin,is_banned,created_at', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, to);

    if (plan)   query = query.eq('subscription_type', plan);
    if (search) query = query.or(`name.ilike.%${search}%,email.ilike.%${search}%`);

    const { data: users, count, error } = await query;
    if (error) throw error;
    res.json({ success: true, data: { users: users || [], total: count } });
  } catch (err) { next(err); }
};

const banUser = async (req, res, next) => {
  try {
    const { data: user, error } = await supabase
      .from('users').update({ is_banned: true }).eq('id', req.params.id).select().single();
    if (error || !user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, message: `User ${user.email} banned` });
  } catch (err) { next(err); }
};

const updatePlan = async (req, res, next) => {
  try {
    const { plan } = req.body;
    const { data: user, error } = await supabase
      .from('users').update({ subscription_type: plan }).eq('id', req.params.id).select().single();
    if (error || !user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: { user } });
  } catch (err) { next(err); }
};

module.exports = { getStats, getUsers, banUser, updatePlan };
