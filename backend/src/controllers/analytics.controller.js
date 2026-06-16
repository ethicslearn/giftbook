const supabase = require('../utils/supabase');

const getAnalytics = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const year   = Number(req.query.year) || new Date().getFullYear();
    const start  = `${year}-01-01`;
    const end    = `${year}-12-31`;

    // All gifts for totals
    const { data: allGifts } = await supabase
      .from('gifts').select('amount, payment_method, relation, gift_date').eq('user_id', userId);

    // Gifts for this year
    const { data: yearGifts } = await supabase
      .from('gifts').select('amount, gift_date')
      .eq('user_id', userId)
      .gte('gift_date', start)
      .lte('gift_date', end);

    const { count: totalEvents } = await supabase
      .from('events').select('*', { count: 'exact', head: true }).eq('user_id', userId);

    const { count: totalGuests } = await supabase
      .from('guests').select('*', { count: 'exact', head: true }).eq('user_id', userId);

    const { data: topGuests } = await supabase
      .from('guests').select('name, relation, total_amount, gift_count')
      .eq('user_id', userId).order('total_amount', { ascending: false }).limit(10);

    const { data: eventBreakdown } = await supabase
      .from('events').select('event_name, event_type, total_amount, total_gifts, event_date')
      .eq('user_id', userId).order('event_date', { ascending: false });

    const gifts = allGifts || [];
    const totalAmount = gifts.reduce((s, g) => s + Number(g.amount), 0);
    const avgAmount   = gifts.length ? totalAmount / gifts.length : 0;
    const totalGifts  = gifts.length;

    // Monthly data
    const monthly = Array.from({ length: 12 }, (_, i) => {
      const m = String(i + 1).padStart(2, '0');
      const monthGifts = (yearGifts || []).filter(g => g.gift_date?.slice(5, 7) === m);
      return {
        month: i + 1,
        total: monthGifts.reduce((s, g) => s + Number(g.amount), 0),
        count: monthGifts.length,
      };
    });

    // Payment method breakdown
    const methodMap = {};
    gifts.forEach(g => {
      const m = g.payment_method || 'Cash';
      if (!methodMap[m]) methodMap[m] = { _id: m, count: 0, total: 0 };
      methodMap[m].count++;
      methodMap[m].total += Number(g.amount);
    });

    // Relation breakdown
    const relMap = {};
    gifts.forEach(g => {
      const r = g.relation || 'Other';
      if (!relMap[r]) relMap[r] = { _id: r, count: 0, total: 0 };
      relMap[r].count++;
      relMap[r].total += Number(g.amount);
    });

    res.json({
      success: true,
      data: {
        summary: { totalGifts, totalEvents, totalGuests, totalAmount, avgAmount },
        monthly,
        paymentMethods: Object.values(methodMap).sort((a, b) => b.count - a.count),
        relations:      Object.values(relMap).sort((a, b) => b.total - a.total),
        topGuests:      topGuests || [],
        eventBreakdown: eventBreakdown || [],
      },
    });
  } catch (err) { next(err); }
};

module.exports = { getAnalytics };
