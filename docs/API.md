# GiftBook API Reference

Base URL (local): http://localhost:5000/api
Base URL (prod):  https://YOUR-APP.onrender.com/api

All protected routes need:  Authorization: Bearer <token>

===========================================================================
 AUTH
===========================================================================

POST /auth/firebase
  Body:     { "idToken": "<Firebase ID token>" }
  Returns:  { user, token, isNew }

GET  /auth/me              (protected)
  Returns:  { user, subscription }

PATCH /auth/profile        (protected)
  Body:     { name?, phone? }

===========================================================================
 EVENTS
===========================================================================

GET    /events              query: type, search, sort, page, limit
GET    /events/:id          returns event + all its gifts
POST   /events              body: { eventName*, eventType, eventDate*, location, description }
                            FREE plan limited to 3 events
PATCH  /events/:id          body: any updatable fields
DELETE /events/:id          also deletes all associated gifts

eventType values: Wedding | Engagement | Birthday | Housewarming | Baby Shower | Religious Event | Other

===========================================================================
 GIFTS
===========================================================================

GET    /gifts               query: eventId, guestId, method, search, page, limit
POST   /gifts               body: { eventId*, guestId?, guestName*, relation, amount*, paymentMethod, notes, date }
PATCH  /gifts/:id
DELETE /gifts/:id

paymentMethod values: Cash | UPI | Bank Transfer | Cheque | Gift Item

===========================================================================
 GUESTS
===========================================================================

GET    /guests              query: search, relation, page, limit
GET    /guests/:id          returns guest + full gift history
POST   /guests              body: { name*, relation, phone, email, notes }
PATCH  /guests/:id
DELETE /guests/:id

relation values: Friend | Uncle | Aunty | Relative | Neighbour | Colleague | Other

===========================================================================
 SUBSCRIPTIONS
===========================================================================

GET    /subscriptions
POST   /subscriptions/order    → creates Razorpay order, returns { order, key }
POST   /subscriptions/verify   body: { razorpay_order_id, razorpay_payment_id, razorpay_signature }
POST   /subscriptions/cancel   → disables auto-renewal

===========================================================================
 FAMILY  (Premium only)
===========================================================================

GET    /family
POST   /family/invite       body: { email*, role (admin|viewer), name? }
PATCH  /family/:id          body: { role }
DELETE /family/:id

===========================================================================
 ANALYTICS
===========================================================================

GET    /analytics           query: year (default: current)
  Returns: { summary, monthly[12], paymentMethods, relations, topGuests, eventBreakdown }

===========================================================================
 AI  (Premium only)
===========================================================================

POST   /ai/recommend        body: { guestId*, eventType? }
  Returns: { recommendation: { suggestedAmount, range, reason, insight, relationship, confidence }, guest, history }

===========================================================================
 ADMIN  (Admin role only)
===========================================================================

GET    /admin/stats
GET    /admin/users         query: search, plan, page, limit
PATCH  /admin/users/:id/ban
PATCH  /admin/users/:id/plan   body: { plan: "free"|"premium" }

===========================================================================
 ERROR FORMAT
===========================================================================

{ "success": false, "message": "Human readable", "errors": [...] }

Status codes:
  200 OK | 201 Created | 400 Bad Request | 401 Unauthenticated
  403 Forbidden (premium required: upgradeRequired: true) | 404 Not Found
  429 Rate Limited | 500 Server Error
