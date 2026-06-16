const supabase = require('../utils/supabase');

const getGifts = async (req, res, next) => {
  try {
    const { eventId, guestId, method, search, page = 1, limit = 50 } = req.query;
    const from = (Number(page) - 1) * Number(limit);
    const to   = from + Number(limit) - 1;

    let query = supabase
      .from('gifts')
      .select('*, events(event_name, event_type, event_date)', { count: 'exact' })
      .eq('user_id', req.user.id)
      .order('gift_date', { ascending: false })
      .range(from, to);

    if (eventId) query = query.eq('event_id', eventId);
    if (guestId) query = query.eq('guest_id', guestId);
    if (method)  query = query.eq('payment_method', method);
    if (search)  query = query.ilike('guest_name', `%${search}%`);

    const { data: gifts, count, error } = await query;
    if (error) throw error;

    const totalAmount = (gifts || []).reduce((s, g) => s + Number(g.amount), 0);
    res.json({ success: true, data: { gifts: gifts || [], total: count, totalAmount } });
  } catch (err) { next(err); }
};

const createGift = async (req, res, next) => {
  try {
    const { eventId, guestId, guestName, relation, amount, paymentMethod, notes, date } = req.body;

    // Verify event belongs to user
    const { data: event } = await supabase
      .from('events').select('id').eq('id', eventId).eq('user_id', req.user.id).single();
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });

    const { data: gift, error } = await supabase
      .from('gifts')
      .insert({
        event_id:       eventId,
        guest_id:       guestId || null,
        user_id:        req.user.id,
        guest_name:     guestName,
        relation:       relation || 'Friend',
        amount:         Number(amount),
        payment_method: paymentMethod || 'Cash',
        notes:          notes || '',
        gift_date:      date || new Date().toISOString().slice(0, 10),
      })
      .select()
      .single();
    if (error) throw error;
    res.status(201).json({ success: true, data: { gift } });
  } catch (err) { next(err); }
};

const updateGift = async (req, res, next) => {
  try {
    const { guestName, relation, amount, paymentMethod, notes, date } = req.body;
    const { data: gift, error } = await supabase
      .from('gifts')
      .update({ guest_name: guestName, relation, amount: Number(amount), payment_method: paymentMethod, notes, gift_date: date })
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .select()
      .single();
    if (error || !gift) return res.status(404).json({ success: false, message: 'Gift not found' });
    res.json({ success: true, data: { gift } });
  } catch (err) { next(err); }
};

const deleteGift = async (req, res, next) => {
  try {
    const { error } = await supabase
      .from('gifts')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.user.id);
    if (error) throw error;
    res.json({ success: true, message: 'Gift deleted' });
  } catch (err) { next(err); }
};

module.exports = { getGifts, createGift, updateGift, deleteGift };
