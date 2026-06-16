const supabase = require('../utils/supabase');

const getGuests = async (req, res, next) => {
  try {
    const { search, relation, page = 1, limit = 30 } = req.query;
    const from = (Number(page) - 1) * Number(limit);
    const to   = from + Number(limit) - 1;

    let query = supabase
      .from('guests')
      .select('*', { count: 'exact' })
      .eq('user_id', req.user.id)
      .order('total_amount', { ascending: false })
      .range(from, to);

    if (relation) query = query.eq('relation', relation);
    if (search)   query = query.ilike('name', `%${search}%`);

    const { data: guests, count, error } = await query;
    if (error) throw error;
    res.json({ success: true, data: { guests: guests || [], total: count } });
  } catch (err) { next(err); }
};

const getGuest = async (req, res, next) => {
  try {
    const { data: guest, error } = await supabase
      .from('guests').select('*').eq('id', req.params.id).eq('user_id', req.user.id).single();
    if (error || !guest) return res.status(404).json({ success: false, message: 'Guest not found' });

    const { data: gifts } = await supabase
      .from('gifts')
      .select('*, events(event_name, event_type, event_date)')
      .eq('guest_id', guest.id)
      .order('gift_date', { ascending: false });

    res.json({ success: true, data: { guest, gifts: gifts || [] } });
  } catch (err) { next(err); }
};

const createGuest = async (req, res, next) => {
  try {
    const { name, relation, phone, email, notes } = req.body;
    const { data: guest, error } = await supabase
      .from('guests')
      .insert({ user_id: req.user.id, name, relation: relation || 'Friend', phone: phone || '', email: email || '', notes: notes || '' })
      .select().single();
    if (error) throw error;
    res.status(201).json({ success: true, data: { guest } });
  } catch (err) { next(err); }
};

const updateGuest = async (req, res, next) => {
  try {
    const { name, relation, phone, email, notes } = req.body;
    const { data: guest, error } = await supabase
      .from('guests')
      .update({ name, relation, phone, email, notes })
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .select().single();
    if (error || !guest) return res.status(404).json({ success: false, message: 'Guest not found' });
    res.json({ success: true, data: { guest } });
  } catch (err) { next(err); }
};

const deleteGuest = async (req, res, next) => {
  try {
    const { error } = await supabase
      .from('guests').delete().eq('id', req.params.id).eq('user_id', req.user.id);
    if (error) throw error;
    res.json({ success: true, message: 'Guest deleted' });
  } catch (err) { next(err); }
};

module.exports = { getGuests, getGuest, createGuest, updateGuest, deleteGuest };
