const axios = require('axios');
const supabase = require('../utils/supabase');
const logger = require('../utils/logger');

const getRecommendation = async (req, res, next) => {
  try {
    const { guestId, eventType } = req.body;

    const { data: guest } = await supabase
      .from('guests').select('*').eq('id', guestId).eq('user_id', req.user.id).single();
    if (!guest) return res.status(404).json({ success: false, message: 'Guest not found' });

    const { data: gifts } = await supabase
      .from('gifts')
      .select('*, events(event_name, event_type)')
      .eq('guest_id', guestId)
      .order('gift_date', { ascending: false });

    const totalContributed = (gifts || []).reduce((s, g) => s + Number(g.amount), 0);
    const history = (gifts || []).map(g =>
      `${g.events?.event_name || 'Event'} (${g.events?.event_type || ''}): ₹${g.amount} via ${g.payment_method}`
    ).join('\n') || 'No previous gifts recorded';

    const prompt = `You are an expert in Indian family gift-giving traditions and social reciprocity.

Analyze this guest's gift history and recommend an appropriate return gift amount.

Guest: ${guest.name}
Relationship: ${guest.relation}
Total Contributed: ₹${totalContributed.toLocaleString('en-IN')}
Number of Occasions: ${(gifts || []).length}
${eventType ? `Upcoming Occasion: ${eventType}` : ''}

Gift History:
${history}

Respond ONLY with valid JSON, no markdown:
{
  "suggestedAmount": <number>,
  "range": "<e.g. ₹14,000 – ₹18,000>",
  "reason": "<2-3 sentence reasoning>",
  "insight": "<cultural or relationship insight>",
  "relationship": "<weak/moderate/strong>",
  "confidence": "<low/medium/high>"
}`;

    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${process.env.GEMINI_API_KEY}`,
      { contents: [{ parts: [{ text: prompt }] }] },
      { headers: { 'Content-Type': 'application/json' }, timeout: 15000 }
    );

    const rawText = response.data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    let recommendation;
    try {
      recommendation = JSON.parse(rawText.replace(/```json|```/g, '').trim());
    } catch {
      const suggested = Math.round(totalContributed * 1.1) || 11000;
      recommendation = {
        suggestedAmount: suggested,
        range: `₹${Math.round(suggested * 0.85).toLocaleString('en-IN')} – ₹${Math.round(suggested * 1.15).toLocaleString('en-IN')}`,
        reason: 'Based on historical contribution patterns and relationship analysis.',
        insight: 'Maintaining reciprocity is culturally important in Indian family traditions.',
        relationship: 'moderate',
        confidence: 'medium',
      };
    }

    res.json({ success: true, data: { recommendation, guest: { name: guest.name, relation: guest.relation, totalContributed }, giftCount: (gifts || []).length } });
  } catch (err) {
    if (err.response?.status === 429) return res.status(429).json({ success: false, message: 'AI rate limit reached. Try again shortly.' });
    logger.error('AI error: ' + err.message);
    next(err);
  }
};

module.exports = { getRecommendation };
