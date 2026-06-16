const supabase = require('../utils/supabase');

const getEvents = async (req, res, next) => {
  try {
    const { type, search, page = 1, limit = 20 } = req.query;
    const from = (Number(page) - 1) * Number(limit);
    const to   = from + Number(limit) - 1;

    let query = supabase
      .from('events')
      .select('*', { count: 'exact' })
      .eq('user_id', req.user.id)
      .eq('is_archived', false)
      .order('event_date', { ascending: false })
      .range(from, to);

    if (type)   query = query.eq('event_type', type);
    if (search) query = query.ilike('event_name', `%${search}%`);

    const { data: events, count, error } = await query;
    if (error) throw error;
    res.json({ success: true, data: { events, total: count, page: Number(page) } });
  } catch (err) { next(err); }
};

const getEvent = async (req, res, next) => {
  try {
    const { data: event, error } = await supabase
      .from('events')
      .select('*')
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .single();
    if (error || !event) return res.status(404).json({ success: false, message: 'Event not found' });

    const { data: gifts } = await supabase
      .from('gifts')
      .select('*')
      .eq('event_id', event.id)
      .order('gift_date', { ascending: false });

    res.json({ success: true, data: { event, gifts: gifts || [] } });
  } catch (err) { next(err); }
};

const createEvent = async (req, res, next) => {
  try {
    const { eventName, eventType, eventDate, location, description } = req.body;
    const { data: event, error } = await supabase
      .from('events')
      .insert({
        user_id:     req.user.id,
        event_name:  eventName,
        event_type:  eventType || 'Other',
        event_date:  eventDate,
        location:    location  || '',
        description: description || '',
      })
      .select()
      .single();
    if (error) throw error;
    res.status(201).json({ success: true, data: { event } });
  } catch (err) { next(err); }
};

const updateEvent = async (req, res, next) => {
  try {
    const { eventName, eventType, eventDate, location, description } = req.body;
    const { data: event, error } = await supabase
      .from('events')
      .update({ event_name: eventName, event_type: eventType, event_date: eventDate, location, description })
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .select()
      .single();
    if (error || !event) return res.status(404).json({ success: false, message: 'Event not found' });
    res.json({ success: true, data: { event } });
  } catch (err) { next(err); }
};

const deleteEvent = async (req, res, next) => {
  try {
    // Gifts are deleted via ON DELETE CASCADE in SQL
    const { error } = await supabase
      .from('events')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.user.id);
    if (error) throw error;
    res.json({ success: true, message: 'Event and its gifts deleted' });
  } catch (err) { next(err); }
};

module.exports = { getEvents, getEvent, createEvent, updateEvent, deleteEvent };
