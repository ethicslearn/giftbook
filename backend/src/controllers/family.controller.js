const supabase = require('../utils/supabase');
const { v4: uuidv4 } = require('uuid');
const logger = require('../utils/logger');

const getFamily = async (req, res, next) => {
  try {
    const { data: members, error } = await supabase
      .from('family_members').select('*').eq('owner_id', req.user.id);
    if (error) throw error;
    res.json({ success: true, data: { members: members || [] } });
  } catch (err) { next(err); }
};

const inviteMember = async (req, res, next) => {
  try {
    const { email, role = 'viewer', name } = req.body;
    const inviteToken = uuidv4();

    const { data: member, error } = await supabase
      .from('family_members')
      .upsert({
        owner_id:     req.user.id,
        email:        email.toLowerCase(),
        name:         name || email.split('@')[0],
        role,
        invite_token: inviteToken,
        status:       'pending',
        invited_at:   new Date().toISOString(),
      }, { onConflict: 'owner_id,email' })
      .select().single();

    if (error) throw error;
    logger.info(`Invite sent to ${email} by ${req.user.email}`);
    res.status(201).json({ success: true, data: { member }, message: 'Invitation sent' });
  } catch (err) { next(err); }
};

const updateRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    const { data: member, error } = await supabase
      .from('family_members')
      .update({ role })
      .eq('id', req.params.id)
      .eq('owner_id', req.user.id)
      .select().single();
    if (error || !member) return res.status(404).json({ success: false, message: 'Member not found' });
    res.json({ success: true, data: { member } });
  } catch (err) { next(err); }
};

const removeMember = async (req, res, next) => {
  try {
    const { error } = await supabase
      .from('family_members').delete().eq('id', req.params.id).eq('owner_id', req.user.id);
    if (error) throw error;
    res.json({ success: true, message: 'Member removed' });
  } catch (err) { next(err); }
};

module.exports = { getFamily, inviteMember, updateRole, removeMember };
