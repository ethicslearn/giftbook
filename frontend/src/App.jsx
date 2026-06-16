import { useState, useEffect, useContext, createContext, useRef } from "react";

// ─── CONTEXT ────────────────────────────────────────────────────────────────
const AppContext = createContext(null);

const DEMO_EVENTS = [
  { id: "e1", name: "Priya & Rahul Wedding", type: "Wedding", date: "2024-02-14", location: "Mumbai", desc: "Grand reception at Taj Lands End", gifts: 28, amount: 485000 },
  { id: "e2", name: "Aarav's Birthday", type: "Birthday", date: "2024-06-10", location: "Delhi", desc: "5th birthday celebration", gifts: 15, amount: 42000 },
  { id: "e3", name: "New Home Housewarming", type: "Housewarming", date: "2024-08-22", location: "Pune", desc: "New flat in Koregaon Park", gifts: 12, amount: 38000 },
];

const DEMO_GIFTS = [
  { id: "g1", eventId: "e1", eventName: "Priya & Rahul Wedding", guest: "Sharma Family", relation: "Uncle", amount: 11000, method: "Cash", notes: "Envelope with blessings", date: "2024-02-14" },
  { id: "g2", eventId: "e1", eventName: "Priya & Rahul Wedding", guest: "Kapoor Brothers", relation: "Friend", amount: 21000, method: "UPI", notes: "GPay transfer", date: "2024-02-14" },
  { id: "g3", eventId: "e1", eventName: "Priya & Rahul Wedding", guest: "Mehta Uncle", relation: "Relative", amount: 51000, method: "Cheque", notes: "Bank cheque", date: "2024-02-14" },
  { id: "g4", eventId: "e2", eventName: "Aarav's Birthday", guest: "Sharma Family", relation: "Uncle", amount: 5100, method: "Cash", notes: "Birthday envelope", date: "2024-06-10" },
  { id: "g5", eventId: "e2", eventName: "Aarav's Birthday", guest: "Verma Aunty", relation: "Neighbour", amount: 1100, method: "Gift Item", notes: "Toy set", date: "2024-06-10" },
  { id: "g6", eventId: "e3", eventName: "New Home Housewarming", guest: "Sharma Family", relation: "Uncle", amount: 11000, method: "UPI", notes: "Housewarming gift", date: "2024-08-22" },
  { id: "g7", eventId: "e3", eventName: "New Home Housewarming", guest: "Joshi Family", relation: "Friend", amount: 5001, method: "Cash", notes: "With sweets", date: "2024-08-22" },
];

const DEMO_GUESTS = [
  { id: "gu1", name: "Sharma Family", relation: "Uncle", phone: "+91 98765 43210", email: "sharma@email.com", totalAmount: 27100, events: 3 },
  { id: "gu2", name: "Kapoor Brothers", relation: "Friend", phone: "+91 87654 32109", email: "kapoor@email.com", totalAmount: 21000, events: 1 },
  { id: "gu3", name: "Mehta Uncle", relation: "Relative", phone: "+91 76543 21098", email: "mehta@email.com", totalAmount: 51000, events: 1 },
  { id: "gu4", name: "Verma Aunty", relation: "Neighbour", phone: "+91 65432 10987", email: "verma@email.com", totalAmount: 1100, events: 1 },
  { id: "gu5", name: "Joshi Family", relation: "Friend", phone: "+91 54321 09876", email: "joshi@email.com", totalAmount: 5001, events: 1 },
];

function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isPremium, setIsPremium] = useState(false);
  const [page, setPage] = useState("landing");
  const [events, setEvents] = useState(DEMO_EVENTS);
  const [gifts, setGifts] = useState(DEMO_GIFTS);
  const [guests, setGuests] = useState(DEMO_GUESTS);
  const [toast, setToast] = useState(null);
  const [showComingSoon, setShowComingSoon] = useState(false);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  };

  const login = (email, name, premium = false) => {
    setUser({ email, name: name || email.split("@")[0], avatar: name ? name[0].toUpperCase() : email[0].toUpperCase() });
    setIsPremium(premium);
    setPage("dashboard");
    showToast(`Welcome back, ${name || email.split("@")[0]}!`);
  };

  const logout = () => {
    setUser(null);
    setIsPremium(false);
    setPage("landing");
  };

  const addEvent = (ev) => {
    const newEv = { ...ev, id: "e" + Date.now(), gifts: 0, amount: 0 };
    setEvents(prev => [newEv, ...prev]);
    showToast("Event created successfully!");
    return newEv;
  };

  const addGift = (gift) => {
    const newGift = { ...gift, id: "g" + Date.now() };
    setGifts(prev => [newGift, ...prev]);
    setEvents(prev => prev.map(e => e.id === gift.eventId
      ? { ...e, gifts: e.gifts + 1, amount: e.amount + Number(gift.amount) }
      : e));
    showToast("Gift recorded!");
  };

  const addGuest = (guest) => {
    const newGuest = { ...guest, id: "gu" + Date.now(), totalAmount: 0, events: 0 };
    setGuests(prev => [newGuest, ...prev]);
    showToast("Guest added!");
    return newGuest;
  };

  const deleteEvent = (id) => {
    setEvents(prev => prev.filter(e => e.id !== id));
    showToast("Event deleted.", "info");
  };

  const deleteGift = (id) => {
    setGifts(prev => prev.filter(g => g.id !== id));
    showToast("Gift removed.", "info");
  };

  return (
    <AppContext.Provider value={{ user, isPremium, page, setPage, events, gifts, guests, login, logout, addEvent, addGift, addGuest, deleteEvent, deleteGift, showToast, toast, showComingSoon, setShowComingSoon }}>
      {children}
    </AppContext.Provider>
  );
}

const useApp = () => useContext(AppContext);

// ─── STYLES ─────────────────────────────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Playfair+Display:wght@700;900&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --indigo: #1E1B4B;
    --indigo-mid: #312E81;
    --indigo-light: #4338CA;
    --gold: #F59E0B;
    --gold-light: #FCD34D;
    --gold-dim: #92400E;
    --cream: #FAFAF7;
    --white: #FFFFFF;
    --slate-50: #F8FAFC;
    --slate-100: #F1F5F9;
    --slate-200: #E2E8F0;
    --slate-400: #94A3B8;
    --slate-600: #475569;
    --slate-700: #334155;
    --slate-800: #1E293B;
    --green: #10B981;
    --red: #EF4444;
    --blue: #3B82F6;
    --purple: #8B5CF6;
    --font: 'Inter', system-ui, sans-serif;
    --display: 'Playfair Display', Georgia, serif;
  }

  body { font-family: var(--font); background: var(--cream); color: var(--slate-800); min-height: 100vh; }

  .app { min-height: 100vh; }

  /* NAV */
  .nav { position: fixed; top: 0; left: 0; right: 0; z-index: 100; background: rgba(30,27,75,0.96); backdrop-filter: blur(12px); border-bottom: 1px solid rgba(245,158,11,0.15); }
  .nav-inner { max-width: 1200px; margin: 0 auto; padding: 0 24px; display: flex; align-items: center; justify-content: space-between; height: 64px; }
  .nav-logo { display: flex; align-items: center; gap: 10px; cursor: pointer; }
  .nav-logo-icon { width: 36px; height: 36px; background: linear-gradient(135deg, var(--gold), var(--gold-light)); border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 18px; }
  .nav-logo-text { font-size: 20px; font-weight: 800; color: white; letter-spacing: -0.5px; }
  .nav-logo-text span { color: var(--gold); }
  .nav-links { display: flex; align-items: center; gap: 8px; }
  .nav-link { color: rgba(255,255,255,0.7); background: none; border: none; cursor: pointer; padding: 8px 14px; border-radius: 8px; font-size: 14px; font-weight: 500; transition: all 0.2s; font-family: var(--font); }
  .nav-link:hover { color: white; background: rgba(255,255,255,0.08); }
  .nav-link.active { color: var(--gold); }
  .btn { display: inline-flex; align-items: center; gap: 8px; border: none; border-radius: 10px; cursor: pointer; font-family: var(--font); font-weight: 600; transition: all 0.2s; text-decoration: none; white-space: nowrap; }
  .btn-sm { padding: 7px 16px; font-size: 13px; border-radius: 8px; }
  .btn-md { padding: 11px 22px; font-size: 14px; }
  .btn-lg { padding: 14px 28px; font-size: 16px; border-radius: 12px; }
  .btn-xl { padding: 18px 36px; font-size: 17px; border-radius: 14px; }
  .btn-primary { background: linear-gradient(135deg, var(--gold), #D97706); color: white; box-shadow: 0 4px 15px rgba(245,158,11,0.3); }
  .btn-primary:hover { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(245,158,11,0.4); }
  .btn-ghost { background: rgba(255,255,255,0.1); color: white; border: 1px solid rgba(255,255,255,0.2); }
  .btn-ghost:hover { background: rgba(255,255,255,0.18); }
  .btn-outline { background: transparent; color: var(--indigo); border: 2px solid var(--indigo); }
  .btn-outline:hover { background: var(--indigo); color: white; }
  .btn-danger { background: var(--red); color: white; }
  .btn-danger:hover { background: #DC2626; }
  .btn-success { background: var(--green); color: white; }
  .btn-indigo { background: linear-gradient(135deg, var(--indigo-light), var(--indigo-mid)); color: white; box-shadow: 0 4px 15px rgba(67,56,202,0.3); }
  .btn-indigo:hover { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(67,56,202,0.4); }

  /* LANDING */
  .landing { padding-top: 64px; }

  .hero { background: linear-gradient(135deg, var(--indigo) 0%, var(--indigo-mid) 50%, #1a1560 100%); min-height: 100vh; display: flex; align-items: center; position: relative; overflow: hidden; }
  .hero-bg-decor { position: absolute; inset: 0; pointer-events: none; }
  .hero-orb { position: absolute; border-radius: 50%; filter: blur(60px); opacity: 0.25; }
  .hero-orb-1 { width: 400px; height: 400px; background: var(--gold); top: -100px; right: -80px; }
  .hero-orb-2 { width: 300px; height: 300px; background: var(--purple); bottom: -80px; left: -60px; }
  .hero-content { max-width: 1200px; margin: 0 auto; padding: 80px 24px; display: grid; grid-template-columns: 1fr 1fr; gap: 80px; align-items: center; }
  .hero-eyebrow { display: inline-flex; align-items: center; gap: 8px; background: rgba(245,158,11,0.15); border: 1px solid rgba(245,158,11,0.3); border-radius: 100px; padding: 6px 16px; font-size: 12px; font-weight: 600; color: var(--gold); letter-spacing: 0.05em; text-transform: uppercase; margin-bottom: 24px; }
  .hero-h1 { font-family: var(--display); font-size: 58px; font-weight: 900; color: white; line-height: 1.08; margin-bottom: 20px; letter-spacing: -1px; }
  .hero-h1 em { color: var(--gold); font-style: normal; }
  .hero-sub { font-size: 18px; color: rgba(255,255,255,0.65); line-height: 1.7; margin-bottom: 36px; max-width: 480px; }
  .hero-ctas { display: flex; gap: 12px; flex-wrap: wrap; }
  .hero-stats { display: flex; gap: 32px; margin-top: 48px; padding-top: 36px; border-top: 1px solid rgba(255,255,255,0.1); }
  .hero-stat-num { font-size: 28px; font-weight: 800; color: white; }
  .hero-stat-label { font-size: 12px; color: rgba(255,255,255,0.5); margin-top: 2px; }
  .hero-visual { display: flex; justify-content: center; }
  .hero-card { background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.12); border-radius: 20px; padding: 28px; backdrop-filter: blur(20px); width: 320px; }
  .hero-card-header { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; }
  .hero-card-icon { width: 44px; height: 44px; background: linear-gradient(135deg, var(--gold), #D97706); border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 20px; }
  .hero-card-title { font-size: 16px; font-weight: 700; color: white; }
  .hero-card-sub { font-size: 12px; color: rgba(255,255,255,0.5); }
  .gift-row { display: flex; align-items: center; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid rgba(255,255,255,0.06); }
  .gift-row:last-child { border-bottom: none; }
  .gift-row-name { font-size: 13px; color: rgba(255,255,255,0.8); font-weight: 500; }
  .gift-row-rel { font-size: 11px; color: rgba(255,255,255,0.4); }
  .gift-row-amt { font-size: 14px; font-weight: 700; color: var(--gold); }
  .hero-card-total { margin-top: 16px; padding: 12px 16px; background: rgba(245,158,11,0.1); border-radius: 10px; display: flex; justify-content: space-between; align-items: center; }
  .hero-card-total-label { font-size: 12px; color: rgba(255,255,255,0.5); }
  .hero-card-total-val { font-size: 18px; font-weight: 800; color: var(--gold); }

  /* SECTIONS */
  .section { padding: 100px 24px; }
  .section-inner { max-width: 1200px; margin: 0 auto; }
  .section-eyebrow { text-align: center; font-size: 12px; font-weight: 700; color: var(--indigo-light); letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: 12px; }
  .section-title { text-align: center; font-family: var(--display); font-size: 42px; font-weight: 900; color: var(--indigo); line-height: 1.15; margin-bottom: 16px; }
  .section-sub { text-align: center; font-size: 17px; color: var(--slate-600); max-width: 560px; margin: 0 auto 60px; line-height: 1.7; }

  /* FEATURES */
  .features-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
  .feature-card { background: white; border: 1px solid var(--slate-200); border-radius: 16px; padding: 28px; transition: all 0.25s; cursor: default; }
  .feature-card:hover { transform: translateY(-4px); box-shadow: 0 20px 40px rgba(30,27,75,0.1); border-color: var(--indigo-light); }
  .feature-icon { width: 52px; height: 52px; border-radius: 14px; display: flex; align-items: center; justify-content: center; font-size: 24px; margin-bottom: 16px; }
  .feature-title { font-size: 17px; font-weight: 700; color: var(--indigo); margin-bottom: 8px; }
  .feature-desc { font-size: 14px; color: var(--slate-600); line-height: 1.6; }

  /* PRICING */
  .pricing-section { background: linear-gradient(135deg, var(--indigo) 0%, var(--indigo-mid) 100%); }
  .pricing-section .section-title { color: white; }
  .pricing-section .section-sub { color: rgba(255,255,255,0.6); }
  .pricing-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; max-width: 800px; margin: 0 auto; }
  .pricing-card { background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.12); border-radius: 20px; padding: 36px; }
  .pricing-card.featured { background: linear-gradient(135deg, rgba(245,158,11,0.15), rgba(245,158,11,0.05)); border-color: var(--gold); }
  .pricing-badge { display: inline-block; background: var(--gold); color: white; font-size: 11px; font-weight: 700; padding: 3px 10px; border-radius: 100px; margin-bottom: 16px; letter-spacing: 0.05em; text-transform: uppercase; }
  .pricing-plan { font-size: 20px; font-weight: 700; color: white; margin-bottom: 8px; }
  .pricing-price { font-size: 42px; font-weight: 900; color: white; margin-bottom: 4px; }
  .pricing-price sub { font-size: 18px; font-weight: 500; opacity: 0.6; }
  .pricing-period { font-size: 13px; color: rgba(255,255,255,0.5); margin-bottom: 28px; }
  .pricing-features { list-style: none; display: flex; flex-direction: column; gap: 10px; margin-bottom: 28px; }
  .pricing-features li { font-size: 14px; color: rgba(255,255,255,0.75); display: flex; align-items: center; gap: 10px; }
  .pricing-features li .check { color: var(--gold); font-size: 16px; }
  .pricing-features li .cross { color: rgba(255,255,255,0.3); }

  /* TESTIMONIALS */
  .testimonials-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
  .testimonial-card { background: white; border: 1px solid var(--slate-200); border-radius: 16px; padding: 28px; }
  .testimonial-stars { color: var(--gold); font-size: 16px; margin-bottom: 14px; }
  .testimonial-text { font-size: 15px; color: var(--slate-700); line-height: 1.65; margin-bottom: 20px; font-style: italic; }
  .testimonial-author { display: flex; align-items: center; gap: 12px; }
  .testimonial-avatar { width: 40px; height: 40px; border-radius: 50%; background: linear-gradient(135deg, var(--indigo-light), var(--gold)); display: flex; align-items: center; justify-content: center; font-size: 16px; font-weight: 700; color: white; }
  .testimonial-name { font-size: 14px; font-weight: 700; color: var(--indigo); }
  .testimonial-title { font-size: 12px; color: var(--slate-400); }

  /* FAQ */
  .faq-list { max-width: 720px; margin: 0 auto; display: flex; flex-direction: column; gap: 12px; }
  .faq-item { background: white; border: 1px solid var(--slate-200); border-radius: 12px; overflow: hidden; }
  .faq-question { padding: 18px 24px; font-size: 15px; font-weight: 600; color: var(--indigo); cursor: pointer; display: flex; justify-content: space-between; align-items: center; background: none; border: none; width: 100%; text-align: left; font-family: var(--font); }
  .faq-answer { padding: 0 24px 18px; font-size: 14px; color: var(--slate-600); line-height: 1.7; }

  /* FOOTER */
  .footer { background: var(--indigo); padding: 60px 24px 32px; }
  .footer-inner { max-width: 1200px; margin: 0 auto; }
  .footer-grid { display: grid; grid-template-columns: 2fr 1fr 1fr 1fr; gap: 48px; margin-bottom: 48px; }
  .footer-brand-desc { font-size: 14px; color: rgba(255,255,255,0.5); line-height: 1.7; margin-top: 12px; max-width: 260px; }
  .footer-heading { font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.4); letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 16px; }
  .footer-links { list-style: none; display: flex; flex-direction: column; gap: 8px; }
  .footer-links a { font-size: 14px; color: rgba(255,255,255,0.6); text-decoration: none; transition: color 0.2s; cursor: pointer; }
  .footer-links a:hover { color: var(--gold); }
  .footer-bottom { border-top: 1px solid rgba(255,255,255,0.08); padding-top: 24px; display: flex; justify-content: space-between; align-items: center; }
  .footer-copy { font-size: 13px; color: rgba(255,255,255,0.4); }

  /* AUTH */
  .auth-page { min-height: 100vh; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, var(--indigo) 0%, var(--indigo-mid) 100%); padding: 80px 24px; }
  .auth-card { background: white; border-radius: 24px; padding: 44px 40px; width: 100%; max-width: 440px; box-shadow: 0 40px 80px rgba(0,0,0,0.25); }
  .auth-logo { display: flex; justify-content: center; margin-bottom: 28px; }
  .auth-title { font-family: var(--display); font-size: 28px; font-weight: 900; color: var(--indigo); text-align: center; margin-bottom: 6px; }
  .auth-sub { font-size: 14px; color: var(--slate-400); text-align: center; margin-bottom: 28px; }
  .form-group { margin-bottom: 16px; }
  .form-label { display: block; font-size: 13px; font-weight: 600; color: var(--slate-700); margin-bottom: 6px; }
  .form-input { width: 100%; padding: 11px 14px; border: 2px solid var(--slate-200); border-radius: 10px; font-size: 14px; font-family: var(--font); color: var(--slate-800); outline: none; transition: border-color 0.2s; background: white; }
  .form-input:focus { border-color: var(--indigo-light); }
  .form-select { width: 100%; padding: 11px 14px; border: 2px solid var(--slate-200); border-radius: 10px; font-size: 14px; font-family: var(--font); color: var(--slate-800); outline: none; background: white; }
  .form-textarea { width: 100%; padding: 11px 14px; border: 2px solid var(--slate-200); border-radius: 10px; font-size: 14px; font-family: var(--font); color: var(--slate-800); outline: none; resize: vertical; min-height: 90px; }
  .form-textarea:focus, .form-select:focus { border-color: var(--indigo-light); }
  .divider { display: flex; align-items: center; gap: 12px; margin: 20px 0; }
  .divider-line { flex: 1; height: 1px; background: var(--slate-200); }
  .divider-text { font-size: 12px; color: var(--slate-400); font-weight: 500; }
  .google-btn { width: 100%; padding: 11px; border: 2px solid var(--slate-200); border-radius: 10px; background: white; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 10px; font-size: 14px; font-weight: 600; color: var(--slate-700); font-family: var(--font); transition: all 0.2s; }
  .google-btn:hover { border-color: var(--indigo-light); background: var(--slate-50); }
  .auth-switch { text-align: center; margin-top: 20px; font-size: 13px; color: var(--slate-400); }
  .auth-switch a { color: var(--indigo-light); cursor: pointer; font-weight: 600; text-decoration: none; }

  /* DASHBOARD LAYOUT */
  .app-layout { display: flex; min-height: 100vh; padding-top: 64px; }
  .sidebar { width: 240px; background: var(--indigo); position: fixed; top: 64px; bottom: 0; left: 0; overflow-y: auto; padding: 20px 12px; flex-shrink: 0; }
  .sidebar-section { margin-bottom: 24px; }
  .sidebar-label { font-size: 10px; font-weight: 700; color: rgba(255,255,255,0.3); letter-spacing: 0.1em; text-transform: uppercase; padding: 0 12px; margin-bottom: 8px; }
  .sidebar-item { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 10px; cursor: pointer; color: rgba(255,255,255,0.6); font-size: 14px; font-weight: 500; transition: all 0.2s; background: none; border: none; width: 100%; text-align: left; font-family: var(--font); }
  .sidebar-item:hover { background: rgba(255,255,255,0.08); color: white; }
  .sidebar-item.active { background: rgba(245,158,11,0.15); color: var(--gold); border-right: 2px solid var(--gold); }
  .sidebar-item .icon { font-size: 16px; width: 20px; text-align: center; }
  .sidebar-premium-badge { margin: 16px 12px; background: linear-gradient(135deg, rgba(245,158,11,0.15), rgba(245,158,11,0.05)); border: 1px solid rgba(245,158,11,0.3); border-radius: 12px; padding: 14px; }
  .sidebar-premium-badge p { font-size: 12px; color: rgba(255,255,255,0.6); margin-bottom: 8px; }
  .main-content { margin-left: 240px; flex: 1; padding: 32px; min-height: calc(100vh - 64px); }

  /* CARDS */
  .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 28px; }
  .stat-card { background: white; border: 1px solid var(--slate-200); border-radius: 16px; padding: 24px; }
  .stat-label { font-size: 12px; font-weight: 600; color: var(--slate-400); text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 8px; }
  .stat-value { font-size: 32px; font-weight: 800; color: var(--indigo); line-height: 1; margin-bottom: 6px; }
  .stat-change { font-size: 12px; color: var(--green); font-weight: 600; }
  .stat-icon { float: right; font-size: 28px; opacity: 0.15; margin-top: -28px; }

  /* PAGE HEADER */
  .page-header { margin-bottom: 28px; }
  .page-title { font-family: var(--display); font-size: 30px; font-weight: 900; color: var(--indigo); margin-bottom: 4px; }
  .page-sub { font-size: 14px; color: var(--slate-400); }
  .page-header-row { display: flex; align-items: center; justify-content: space-between; }

  /* TABLE */
  .table-card { background: white; border: 1px solid var(--slate-200); border-radius: 16px; overflow: hidden; margin-bottom: 24px; }
  .table-card-header { padding: 20px 24px; border-bottom: 1px solid var(--slate-200); display: flex; justify-content: space-between; align-items: center; }
  .table-card-title { font-size: 16px; font-weight: 700; color: var(--indigo); }
  .table-wrap { overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; }
  th { padding: 10px 20px; text-align: left; font-size: 11px; font-weight: 700; color: var(--slate-400); text-transform: uppercase; letter-spacing: 0.05em; background: var(--slate-50); border-bottom: 1px solid var(--slate-200); }
  td { padding: 14px 20px; font-size: 14px; color: var(--slate-700); border-bottom: 1px solid var(--slate-100); vertical-align: middle; }
  tr:last-child td { border-bottom: none; }
  tr:hover td { background: var(--slate-50); }

  /* BADGE */
  .badge { display: inline-flex; align-items: center; gap: 4px; padding: 3px 10px; border-radius: 100px; font-size: 11px; font-weight: 700; }
  .badge-gold { background: rgba(245,158,11,0.12); color: #92400E; }
  .badge-green { background: rgba(16,185,129,0.1); color: #065F46; }
  .badge-blue { background: rgba(59,130,246,0.1); color: #1E3A8A; }
  .badge-purple { background: rgba(139,92,246,0.1); color: #4C1D95; }
  .badge-red { background: rgba(239,68,68,0.1); color: #991B1B; }
  .badge-gray { background: var(--slate-100); color: var(--slate-600); }

  /* MODAL */
  .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 20px; backdrop-filter: blur(4px); }
  .modal { background: white; border-radius: 20px; padding: 36px; width: 100%; max-width: 480px; max-height: 90vh; overflow-y: auto; box-shadow: 0 40px 80px rgba(0,0,0,0.2); }
  .modal-title { font-family: var(--display); font-size: 22px; font-weight: 900; color: var(--indigo); margin-bottom: 6px; }
  .modal-sub { font-size: 13px; color: var(--slate-400); margin-bottom: 24px; }
  .modal-actions { display: flex; gap: 10px; justify-content: flex-end; margin-top: 24px; }

  /* CHART */
  .chart-card { background: white; border: 1px solid var(--slate-200); border-radius: 16px; padding: 24px; margin-bottom: 24px; }
  .chart-title { font-size: 15px; font-weight: 700; color: var(--indigo); margin-bottom: 20px; }
  .bar-chart { display: flex; align-items: flex-end; gap: 8px; height: 140px; }
  .bar-wrap { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 6px; }
  .bar { width: 100%; background: linear-gradient(180deg, var(--indigo-light), var(--indigo-mid)); border-radius: 6px 6px 0 0; transition: height 0.4s; min-height: 4px; }
  .bar:hover { background: linear-gradient(180deg, var(--gold), #D97706); }
  .bar-label { font-size: 10px; color: var(--slate-400); text-align: center; }

  /* AI */
  .ai-card { background: linear-gradient(135deg, var(--indigo) 0%, var(--indigo-mid) 100%); border-radius: 20px; padding: 32px; color: white; margin-bottom: 24px; }
  .ai-result { background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.15); border-radius: 14px; padding: 24px; margin-top: 20px; }
  .ai-amount { font-size: 38px; font-weight: 900; color: var(--gold); }
  .ai-range { font-size: 14px; color: rgba(255,255,255,0.6); margin-top: 4px; }

  /* PREMIUM GATE */
  .premium-gate { text-align: center; padding: 80px 24px; }
  .premium-gate-icon { font-size: 56px; margin-bottom: 20px; }
  .premium-gate-title { font-family: var(--display); font-size: 28px; font-weight: 900; color: var(--indigo); margin-bottom: 10px; }
  .premium-gate-sub { font-size: 15px; color: var(--slate-400); margin-bottom: 28px; }

  /* AD BANNER */

  /* TOAST */
  .toast { position: fixed; bottom: 28px; right: 28px; z-index: 9999; background: var(--indigo); color: white; padding: 14px 20px; border-radius: 12px; font-size: 14px; font-weight: 500; box-shadow: 0 8px 32px rgba(30,27,75,0.3); display: flex; align-items: center; gap: 10px; animation: slideUp 0.3s ease; max-width: 320px; }
  .toast.info { background: var(--slate-700); }
  .toast.error { background: var(--red); }
  @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }

  /* SEARCH BAR */
  .search-bar { display: flex; align-items: center; gap: 10px; background: white; border: 2px solid var(--slate-200); border-radius: 10px; padding: 8px 14px; margin-bottom: 16px; }
  .search-bar input { border: none; outline: none; flex: 1; font-size: 14px; font-family: var(--font); color: var(--slate-800); background: transparent; }

  /* USER AVATAR */
  .user-avatar { width: 34px; height: 34px; border-radius: 50%; background: linear-gradient(135deg, var(--gold), #D97706); display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 700; color: white; cursor: pointer; }

  /* EMPTY STATE */
  .empty { text-align: center; padding: 60px 24px; }
  .empty-icon { font-size: 48px; margin-bottom: 14px; opacity: 0.5; }
  .empty-title { font-size: 17px; font-weight: 700; color: var(--slate-600); margin-bottom: 8px; }
  .empty-sub { font-size: 14px; color: var(--slate-400); margin-bottom: 20px; }

  /* GRID HELPERS */
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
  .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }

  /* EVENT CARD */
  .event-card { background: white; border: 1px solid var(--slate-200); border-radius: 16px; padding: 24px; transition: all 0.2s; }
  .event-card:hover { box-shadow: 0 8px 24px rgba(30,27,75,0.08); border-color: var(--indigo-light); transform: translateY(-2px); }
  .event-type-badge { display: inline-flex; align-items: center; gap: 6px; }

  /* GUEST CARD */
  .guest-card { background: white; border: 1px solid var(--slate-200); border-radius: 14px; padding: 20px; }
  .guest-avatar { width: 48px; height: 48px; border-radius: 50%; background: linear-gradient(135deg, var(--indigo-light), var(--indigo)); display: flex; align-items: center; justify-content: center; font-size: 20px; font-weight: 700; color: white; margin-bottom: 12px; }

  /* RESPONSIVE */
  @media (max-width: 900px) {
    .hero-content { grid-template-columns: 1fr; gap: 40px; }
    .hero-visual { display: none; }
    .hero-h1 { font-size: 40px; }
    .features-grid { grid-template-columns: 1fr; }
    .pricing-grid { grid-template-columns: 1fr; }
    .testimonials-grid { grid-template-columns: 1fr; }
    .stats-grid { grid-template-columns: repeat(2, 1fr); }
    .sidebar { display: none; }
    .main-content { margin-left: 0; padding: 16px; }
    .footer-grid { grid-template-columns: 1fr 1fr; }
    .grid-2, .grid-3 { grid-template-columns: 1fr; }
  }
`;

// ─── COMPONENTS ─────────────────────────────────────────────────────────────

function Toast() {
  const { toast } = useApp();
  if (!toast) return null;
  return (
    <div className={`toast ${toast.type || ""}`}>
      <span>{toast.type === "success" || !toast.type ? "✓" : toast.type === "info" ? "ℹ" : "✗"}</span>
      {toast.msg}
    </div>
  );
}

function Nav() {
  const { user, logout, setPage, page } = useApp();
  return (
    <nav className="nav">
      <div className="nav-inner">
        <div className="nav-logo" onClick={() => setPage(user ? "dashboard" : "landing")}>
          <div className="nav-logo-icon">🎁</div>
          <div className="nav-logo-text">Gift<span>Book</span></div>
        </div>
        <div className="nav-links">
          {!user ? (
            <>
              <button className="nav-link" onClick={() => setPage("landing")}>Home</button>
              <button className="nav-link" onClick={() => setPage("login")} style={{ marginRight: 4 }}>Sign In</button>
              <button className="btn btn-primary btn-sm" onClick={() => setPage("register")}>Start Free</button>
            </>
          ) : (
            <>
              <button className={`nav-link ${page === "dashboard" ? "active" : ""}`} onClick={() => setPage("dashboard")}>Dashboard</button>
              <button className={`nav-link ${page === "events" ? "active" : ""}`} onClick={() => setPage("events")}>Events</button>
              <button className={`nav-link ${page === "gifts" ? "active" : ""}`} onClick={() => setPage("gifts")}>Gifts</button>
              <button className={`nav-link ${page === "guests" ? "active" : ""}`} onClick={() => setPage("guests")}>Guests</button>
              <div style={{ width: 1, height: 24, background: "rgba(255,255,255,0.15)", margin: "0 4px" }} />
              <div className="user-avatar" title={user.name} onClick={logout}>{user.avatar}</div>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

// ─── LANDING ────────────────────────────────────────────────────────────────
const EVENT_TYPE_EMOJI = { Wedding: "💍", Birthday: "🎂", Housewarming: "🏠", Engagement: "💑", "Baby Shower": "👶", "Religious Event": "🙏", Other: "🎉" };
const PAYMENT_COLORS = { Cash: "badge-gold", UPI: "badge-blue", "Bank Transfer": "badge-green", Cheque: "badge-purple", "Gift Item": "badge-red" };

function FaqItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="faq-item">
      <button className="faq-question" onClick={() => setOpen(!open)}>
        {q} <span>{open ? "−" : "+"}</span>
      </button>
      {open && <div className="faq-answer">{a}</div>}
    </div>
  );
}

function Landing() {
  const { setPage, setShowComingSoon } = useApp();
  const features = [
    { icon: "📅", bg: "rgba(99,102,241,0.1)", title: "Event Tracking", desc: "Create and manage unlimited events — weddings, birthdays, housewarmings — with full gift history." },
    { icon: "🤖", bg: "rgba(245,158,11,0.1)", title: "AI Recommendations", desc: "Let Gemini AI analyze contribution history and suggest the perfect return gift amount." },
    { icon: "👨‍👩‍👧", bg: "rgba(16,185,129,0.1)", title: "Family Sharing", desc: "Invite family members with role-based access — Owner, Admin, or Viewer." },
    { icon: "🔍", bg: "rgba(59,130,246,0.1)", title: "Gift History", desc: "Instantly search any guest's full contribution history across all events." },
    { icon: "📊", bg: "rgba(139,92,246,0.1)", title: "Analytics", desc: "Visual dashboards showing top contributors, event breakdowns, and relationship insights." },
    { icon: "📄", bg: "rgba(239,68,68,0.1)", title: "Export Reports", desc: "Download professional PDF and Excel reports for any event or guest." },
  ];
  const testimonials = [
    { name: "Anjali Sharma", title: "Mumbai", text: "Finally a digital solution for our shaadi ledger! We used to maintain 3 registers for wedding gifts. GiftBook replaced all of them.", stars: 5, init: "A" },
    { name: "Rajesh Patel", title: "Ahmedabad", text: "The AI recommendation feature is brilliant. It analyzed 20 years of family gift history and gave us the perfect suggestion for our cousin's wedding.", stars: 5, init: "R" },
    { name: "Meera Krishnan", title: "Chennai", text: "Family sharing with viewer access for our elders is a game-changer. No more WhatsApp groups for gift tracking!", stars: 5, init: "M" },
  ];
  const faqs = [
    { q: "Is my data secure?", a: "Yes. All data is encrypted and stored securely in MongoDB Atlas. We use Firebase Authentication and JWT tokens — your family's records are completely private." },
    { q: "Can I use GiftBook for free?", a: "Absolutely. The free plan lets you create up to 3 events and track unlimited gifts. Premium unlocks AI, exports, and family sharing." },
    { q: "How does the AI recommendation work?", a: "Our AI (powered by Google Gemini) analyzes a guest's complete contribution history, relationship type, and event context to suggest an appropriate return gift amount." },
    { q: "Can multiple family members use the same account?", a: "Yes! With Premium's Family Sharing feature, invite family members with different permission levels — Owner, Admin, or Viewer." },
    { q: "What payment methods can I track?", a: "Cash, UPI, Bank Transfer, Cheque, and Gift Items are all supported with full notes." },
  ];

  return (
    <div className="landing">
      {/* HERO */}
      <div className="hero">
        <div className="hero-bg-decor">
          <div className="hero-orb hero-orb-1" />
          <div className="hero-orb hero-orb-2" />
        </div>
        <div className="hero-content">
          <div>
            <div className="hero-eyebrow">✨ Trusted by 10,000+ Indian Families</div>
            <h1 className="hero-h1">Never Lose Track of <em>Family Gift Records</em> Again</h1>
            <p className="hero-sub">Track wedding gifts, event contributions, and family gift history with AI-powered insights. The digital ledger your family deserves.</p>
            <div className="hero-ctas">
              <button className="btn btn-primary btn-xl" onClick={() => setPage("register")}>Start Free →</button>
              <button className="btn btn-ghost btn-xl" onClick={() => setPage("login")}>Sign In</button>
            </div>
            <div className="hero-stats">
              {[["10K+","Families"], ["500K+","Gifts Tracked"], ["₹50Cr+","Value Recorded"]].map(([n,l]) => (
                <div key={l}><div className="hero-stat-num">{n}</div><div className="hero-stat-label">{l}</div></div>
              ))}
            </div>
          </div>
          <div className="hero-visual">
            <div className="hero-card">
              <div className="hero-card-header">
                <div className="hero-card-icon">💍</div>
                <div>
                  <div className="hero-card-title">Priya & Rahul Wedding</div>
                  <div className="hero-card-sub">Feb 14, 2024 • Mumbai</div>
                </div>
              </div>
              {[["Sharma Family","Uncle","₹11,000"],["Kapoor Brothers","Friend","₹21,000"],["Mehta Uncle","Relative","₹51,000"]].map(([n,r,a]) => (
                <div className="gift-row" key={n}>
                  <div><div className="gift-row-name">{n}</div><div className="gift-row-rel">{r}</div></div>
                  <div className="gift-row-amt">{a}</div>
                </div>
              ))}
              <div className="hero-card-total">
                <div className="hero-card-total-label">Total Received</div>
                <div className="hero-card-total-val">₹4,85,000</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* FEATURES */}
      <div className="section" style={{ background: "white" }}>
        <div className="section-inner">
          <div className="section-eyebrow">Features</div>
          <h2 className="section-title">Everything your family needs</h2>
          <p className="section-sub">From the first envelope to the last cheque — GiftBook handles your entire gift ledger with modern tools.</p>
          <div className="features-grid">
            {features.map(f => (
              <div className="feature-card" key={f.title}>
                <div className="feature-icon" style={{ background: f.bg }}>{f.icon}</div>
                <div className="feature-title">{f.title}</div>
                <div className="feature-desc">{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* PRICING */}
      <div className="section pricing-section">
        <div className="section-inner">
          <div className="section-eyebrow" style={{ color: "rgba(255,255,255,0.5)" }}>Pricing</div>
          <h2 className="section-title">Simple, honest pricing</h2>
          <p className="section-sub">Start free. Upgrade when your family grows.</p>
          <div className="pricing-grid">
            <div className="pricing-card">
              <div className="pricing-plan">Free</div>
              <div className="pricing-price">₹0</div>
              <div className="pricing-period">Forever free</div>
              <ul className="pricing-features">
                {["Up to 3 Events","Unlimited Gifts","Guest History","Basic Analytics"].map(f => <li key={f}><span className="check">✓</span>{f}</li>)}
                {["AI Recommendations","PDF / Excel Export","Family Sharing","Zero Ads (Premium)"].map(f => <li key={f}><span className="cross" style={{color:"rgba(255,255,255,0.2)"}}>✗</span><span style={{opacity:0.4}}>{f}</span></li>)}
              </ul>
              <button className="btn btn-ghost btn-md" style={{width:"100%"}} onClick={() => setPage("register")}>Get Started Free</button>
            </div>
            <div className="pricing-card featured">
              <div className="pricing-badge">Most Popular</div>
              <div className="pricing-plan">Premium</div>
              <div className="pricing-price">₹999<sub>/yr</sub></div>
              <div className="pricing-period">That's just ₹83/month</div>
              <ul className="pricing-features">
                {["Unlimited Events","AI Gift Recommendations","PDF & Excel Export","Family Sharing (3 members)","Advanced Analytics","Zero Ads","Priority Support"].map(f => <li key={f}><span className="check">✓</span>{f}</li>)}
              </ul>
              <button className="btn btn-primary btn-md" style={{width:"100%"}} onClick={() => setShowComingSoon(true)}>Upgrade to Premium →</button>
            </div>
          </div>
        </div>
      </div>

      {/* TESTIMONIALS */}
      <div className="section" style={{ background: "white" }}>
        <div className="section-inner">
          <div className="section-eyebrow">Testimonials</div>
          <h2 className="section-title">Loved by families across India</h2>
          <p className="section-sub">Join thousands of families who've digitized their gift records.</p>
          <div className="testimonials-grid">
            {testimonials.map(t => (
              <div className="testimonial-card" key={t.name}>
                <div className="testimonial-stars">{"★".repeat(t.stars)}</div>
                <p className="testimonial-text">"{t.text}"</p>
                <div className="testimonial-author">
                  <div className="testimonial-avatar">{t.init}</div>
                  <div>
                    <div className="testimonial-name">{t.name}</div>
                    <div className="testimonial-title">{t.title}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* FAQ */}
      <div className="section" style={{ background: "var(--slate-50)" }}>
        <div className="section-inner">
          <div className="section-eyebrow">FAQ</div>
          <h2 className="section-title">Common Questions</h2>
          <p className="section-sub">Everything you need to know about GiftBook.</p>
          <div className="faq-list">
            {faqs.map(f => <FaqItem key={f.q} q={f.q} a={f.a} />)}
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="section" style={{ background: "linear-gradient(135deg, var(--indigo) 0%, var(--indigo-mid) 100%)", textAlign: "center" }}>
        <div className="section-inner">
          <div style={{ fontSize: 48, marginBottom: 20 }}>🎁</div>
          <h2 style={{ fontFamily: "var(--display)", fontSize: 42, fontWeight: 900, color: "white", marginBottom: 16 }}>Start tracking gifts today</h2>
          <p style={{ fontSize: 17, color: "rgba(255,255,255,0.6)", marginBottom: 32 }}>Free forever. No credit card required.</p>
          <button className="btn btn-primary btn-xl" onClick={() => setPage("register")}>Create Free Account →</button>
        </div>
      </div>

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-inner">
          <div className="footer-grid">
            <div>
              <div className="nav-logo"><div className="nav-logo-icon">🎁</div><div className="nav-logo-text">Gift<span>Book</span></div></div>
              <div className="footer-brand-desc">The AI-powered family gift ledger. Remember every gift, forever.</div>
            </div>
            {[["Product",["Features","Pricing","AI Recommendations","Family Sharing"]],["Company",["About","Blog","Careers","Press"]],["Legal",["Privacy Policy","Terms of Service","Cookie Policy","Contact"]]].map(([h,ls]) => (
              <div key={h}>
                <div className="footer-heading">{h}</div>
                <ul className="footer-links">{ls.map(l => <li key={l}><a>{l}</a></li>)}</ul>
              </div>
            ))}
          </div>
          <div className="footer-bottom">
            <div className="footer-copy">© 2024 GiftBook. All rights reserved.</div>
            <div style={{ display: "flex", gap: 16 }}>
              {["Twitter","Instagram","Facebook"].map(s => <a key={s} style={{ fontSize: 13, color: "rgba(255,255,255,0.4)", cursor: "pointer" }}>{s}</a>)}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

// ─── AUTH ────────────────────────────────────────────────────────────────────
function LoginPage() {
  const { login, setPage } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = () => {
    if (!email) return;
    setLoading(true);
    setTimeout(() => {
      const premium = email.includes("premium");
      login(email, null, premium);
      setLoading(false);
    }, 900);
  };

  const handleGoogle = () => {
    setLoading(true);
    setTimeout(() => { login("demo@gmail.com", "Demo User", false); setLoading(false); }, 700);
  };

  return (
    <div className="auth-page" style={{ paddingTop: 84 }}>
      <div className="auth-card">
        <div className="auth-logo"><div className="nav-logo-icon" style={{width:52,height:52,fontSize:26}}>🎁</div></div>
        <div className="auth-title">Welcome back</div>
        <div className="auth-sub">Sign in to your GiftBook account</div>
        <button className="google-btn" onClick={handleGoogle}>
          <span style={{ fontSize: 18 }}>G</span> Continue with Google
        </button>
        <div className="divider"><div className="divider-line" /><div className="divider-text">or</div><div className="divider-line" /></div>
        <div className="form-group">
          <label className="form-label">Email Address</label>
          <input className="form-input" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label">Password</label>
          <input className="form-input" type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} />
        </div>
        <button className="btn btn-indigo btn-md" style={{ width: "100%", justifyContent: "center" }} onClick={handleLogin} disabled={loading}>
          {loading ? "Signing in…" : "Sign In →"}
        </button>
        <div className="auth-switch">Don't have an account? <a onClick={() => setPage("register")}>Create one free</a></div>
        <div style={{ textAlign: "center", marginTop: 10 }}>
          <span style={{ fontSize: 11, color: "var(--slate-400)" }}>Tip: use "premium@gmail.com" to demo Premium plan</span>
        </div>
      </div>
    </div>
  );
}

function RegisterPage() {
  const { login, setPage } = useApp();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = () => {
    if (!email || !name) return;
    setLoading(true);
    setTimeout(() => { login(email, name, false); setLoading(false); }, 900);
  };

  return (
    <div className="auth-page" style={{ paddingTop: 84 }}>
      <div className="auth-card">
        <div className="auth-logo"><div className="nav-logo-icon" style={{width:52,height:52,fontSize:26}}>🎁</div></div>
        <div className="auth-title">Create your account</div>
        <div className="auth-sub">Free forever. No credit card required.</div>
        <button className="google-btn" onClick={() => { setLoading(true); setTimeout(() => { login("new@gmail.com", "New User", false); setLoading(false); }, 700); }}>
          <span style={{ fontSize: 18 }}>G</span> Continue with Google
        </button>
        <div className="divider"><div className="divider-line" /><div className="divider-text">or</div><div className="divider-line" /></div>
        <div className="form-group">
          <label className="form-label">Full Name</label>
          <input className="form-input" placeholder="Rahul Sharma" value={name} onChange={e => setName(e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label">Email Address</label>
          <input className="form-input" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label">Password</label>
          <input className="form-input" type="password" placeholder="Create a strong password" />
        </div>
        <button className="btn btn-primary btn-md" style={{ width: "100%", justifyContent: "center" }} onClick={handleRegister} disabled={loading}>
          {loading ? "Creating account…" : "Create Free Account →"}
        </button>
        <div className="auth-switch">Already have an account? <a onClick={() => setPage("login")}>Sign in</a></div>
      </div>
    </div>
  );
}

// ─── APP LAYOUT ──────────────────────────────────────────────────────────────
const NAV_ITEMS = [
  { label: "Dashboard", icon: "📊", page: "dashboard" },
  { label: "Events", icon: "📅", page: "events" },
  { label: "Gifts", icon: "🎁", page: "gifts" },
  { label: "Guests", icon: "👥", page: "guests" },
  { label: "Analytics", icon: "📈", page: "analytics" },
  { label: "AI Insights", icon: "🤖", page: "ai", premium: true },
  { label: "Family Sharing", icon: "👨‍👩‍👧", page: "family", premium: true },
  { label: "Export", icon: "📄", page: "export", premium: true },
  { label: "Subscription", icon: "⭐", page: "subscription" },
];

function Sidebar() {
  const { page, setPage, isPremium, user, logout, setShowComingSoon } = useApp();
  return (
    <div className="sidebar">
      <div className="sidebar-section">
        <div className="sidebar-label">Main</div>
        {NAV_ITEMS.filter(i => !i.premium).map(item => (
          <button key={item.page} className={`sidebar-item ${page === item.page ? "active" : ""}`} onClick={() => setPage(item.page)}>
            <span className="icon">{item.icon}</span>{item.label}
          </button>
        ))}
      </div>
      <div className="sidebar-section">
        <div className="sidebar-label">Premium</div>
        {NAV_ITEMS.filter(i => i.premium).map(item => (
          <button key={item.page} className={`sidebar-item ${page === item.page ? "active" : ""}`} onClick={() => setPage(item.page)}>
            <span className="icon">{item.icon}</span>{item.label}
            {!isPremium && <span style={{ marginLeft: "auto", fontSize: 11, background: "rgba(245,158,11,0.2)", color: "var(--gold)", padding: "2px 6px", borderRadius: 6 }}>PRO</span>}
          </button>
        ))}
      </div>
      {!isPremium && (
        <div className="sidebar-premium-badge">
          <p>Unlock AI, exports & family sharing</p>
          <button className="btn btn-primary btn-sm" style={{ width: "100%", justifyContent: "center" }} onClick={() => setShowComingSoon(true)}>Upgrade ₹999/yr</button>
        </div>
      )}
      <div style={{ padding: "12px 12px 0" }}>
        <button className="sidebar-item" onClick={logout}><span className="icon">🚪</span>Sign Out</button>
      </div>
    </div>
  );
}


function PremiumGate({ feature }) {
  const { setShowComingSoon } = useApp();
  return (
    <div className="premium-gate">
      <div className="premium-gate-icon">⭐</div>
      <div className="premium-gate-title">Premium Feature</div>
      <div className="premium-gate-sub">{feature} is available on the Premium plan (₹999/year). Payments are launching very soon!</div>
      <button className="btn btn-primary btn-lg" onClick={() => setShowComingSoon(true)}>View Premium Plans →</button>
    </div>
  );
}

// ─── DASHBOARD ───────────────────────────────────────────────────────────────
function BarChart({ data, labels }) {
  const max = Math.max(...data, 1);
  return (
    <div className="bar-chart">
      {data.map((v, i) => (
        <div className="bar-wrap" key={i}>
          <div className="bar" style={{ height: `${(v / max) * 120}px` }} title={`₹${v.toLocaleString("en-IN")}`} />
          <div className="bar-label">{labels[i]}</div>
        </div>
      ))}
    </div>
  );
}

function Dashboard() {
  const { events, gifts, guests, isPremium } = useApp();
  const totalAmount = gifts.reduce((s, g) => s + Number(g.amount), 0);
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const monthlyData = months.map((_, i) => gifts.filter(g => new Date(g.date).getMonth() === i).reduce((s, g) => s + Number(g.amount), 0));

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-sub">Your gift tracking overview</p>
      </div>
      <div className="stats-grid">
        {[
          { label: "Total Events", value: events.length, icon: "📅", change: "+2 this year" },
          { label: "Total Gifts", value: gifts.length, icon: "🎁", change: "+5 this month" },
          { label: "Contributors", value: guests.length, icon: "👥", change: "+3 new" },
          { label: "Total Received", value: "₹" + totalAmount.toLocaleString("en-IN"), icon: "💰", change: "Across all events" },
        ].map(s => (
          <div className="stat-card" key={s.label}>
            <div className="stat-label">{s.label}</div>
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-value" style={{ fontSize: s.label === "Total Received" ? 22 : 32 }}>{s.value}</div>
            <div className="stat-change">{s.change}</div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        <div className="chart-card">
          <div className="chart-title">Monthly Contributions 2024</div>
          <BarChart data={monthlyData} labels={months.map(m => m.slice(0,3))} />
        </div>
        <div className="chart-card">
          <div className="chart-title">Top Contributors</div>
          {guests.sort((a,b) => b.totalAmount - a.totalAmount).slice(0,5).map(g => (
            <div key={g.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"8px 0", borderBottom:"1px solid var(--slate-100)" }}>
              <div>
                <div style={{ fontSize:14, fontWeight:600, color:"var(--indigo)" }}>{g.name}</div>
                <div style={{ fontSize:12, color:"var(--slate-400)" }}>{g.relation} · {g.events} event{g.events !== 1 ? "s" : ""}</div>
              </div>
              <div style={{ fontSize:15, fontWeight:700, color:"var(--gold)" }}>₹{g.totalAmount.toLocaleString("en-IN")}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="table-card">
        <div className="table-card-header">
          <div className="table-card-title">Recent Gifts</div>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Guest</th><th>Event</th><th>Amount</th><th>Method</th><th>Date</th></tr></thead>
            <tbody>
              {gifts.slice(0,6).map(g => (
                <tr key={g.id}>
                  <td><b>{g.guest}</b><br/><span style={{fontSize:11,color:"var(--slate-400)"}}>{g.relation}</span></td>
                  <td>{g.eventName}</td>
                  <td style={{fontWeight:700,color:"var(--indigo)"}}>₹{Number(g.amount).toLocaleString("en-IN")}</td>
                  <td><span className={`badge ${PAYMENT_COLORS[g.method] || "badge-gray"}`}>{g.method}</span></td>
                  <td style={{color:"var(--slate-400)",fontSize:13}}>{g.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── EVENTS ──────────────────────────────────────────────────────────────────
function EventModal({ onClose, onSave }) {
  const [form, setForm] = useState({ name:"", type:"Wedding", date:"", location:"", desc:"" });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-title">Create New Event</div>
        <div className="modal-sub">Fill in the event details to start tracking gifts</div>
        <div className="form-group"><label className="form-label">Event Name *</label><input className="form-input" placeholder="e.g. Priya & Rahul Wedding" value={form.name} onChange={e => set("name", e.target.value)} /></div>
        <div className="form-group"><label className="form-label">Event Type</label>
          <select className="form-select" value={form.type} onChange={e => set("type", e.target.value)}>
            {["Wedding","Engagement","Birthday","Housewarming","Baby Shower","Religious Event","Other"].map(t => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div className="grid-2">
          <div className="form-group"><label className="form-label">Date</label><input className="form-input" type="date" value={form.date} onChange={e => set("date", e.target.value)} /></div>
          <div className="form-group"><label className="form-label">Location</label><input className="form-input" placeholder="City, Venue" value={form.location} onChange={e => set("location", e.target.value)} /></div>
        </div>
        <div className="form-group"><label className="form-label">Description</label><textarea className="form-textarea" placeholder="Add any notes about this event..." value={form.desc} onChange={e => set("desc", e.target.value)} /></div>
        <div className="modal-actions">
          <button className="btn btn-sm" style={{background:"var(--slate-100)",color:"var(--slate-600)"}} onClick={onClose}>Cancel</button>
          <button className="btn btn-primary btn-sm" onClick={() => { if (form.name) { onSave(form); onClose(); } }}>Create Event</button>
        </div>
      </div>
    </div>
  );
}

function Events() {
  const { events, addEvent, deleteEvent, isPremium, setPage } = useApp();
  const [search, setSearch] = useState("");

  const filtered = events.filter(e =>
    e.name.toLowerCase().includes(search.toLowerCase()) ||
    e.type.toLowerCase().includes(search.toLowerCase())
  );

  const canCreate = isPremium || events.length < 3;

  return (
    <div>
      {showModal && <EventModal onClose={() => setShowModal(false)} onSave={addEvent} />}
      <div className="page-header">
        <div className="page-header-row">
          <div>
            <h1 className="page-title">Events</h1>
            <p className="page-sub">{events.length} event{events.length !== 1 ? "s" : ""} · {isPremium ? "Unlimited" : `${3 - events.length} remaining on Free`}</p>
          </div>
          <button className="btn btn-primary btn-md" onClick={() => canCreate ? setShowModal(true) : setShowComingSoon(true)} disabled={!canCreate && !isPremium}>
            + New Event
          </button>
        </div>
      </div>
      {!isPremium && events.length >= 3 && (
        <div style={{ background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.3)", borderRadius: 12, padding: "14px 18px", marginBottom: 20, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 14, color: "var(--gold-dim)" }}>⚠️ You've reached the 3-event limit on the Free plan.</span>
          <button className="btn btn-primary btn-sm" onClick={() => setShowComingSoon(true)}>Upgrade for Unlimited</button>
        </div>
      )}
      <div className="search-bar">
        <span>🔍</span>
        <input placeholder="Search events…" value={search} onChange={e => setSearch(e.target.value)} />
      </div>
      <div className="grid-3">
        {filtered.map(ev => (
          <div className="event-card" key={ev.id}>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:14 }}>
              <div style={{ fontSize:28 }}>{EVENT_TYPE_EMOJI[ev.type] || "🎉"}</div>
              <span className="badge badge-blue">{ev.type}</span>
            </div>
            <div style={{ fontSize:17, fontWeight:700, color:"var(--indigo)", marginBottom:4 }}>{ev.name}</div>
            <div style={{ fontSize:13, color:"var(--slate-400)", marginBottom:12 }}>📅 {ev.date} {ev.location ? `· 📍 ${ev.location}` : ""}</div>
            {ev.desc && <div style={{ fontSize:13, color:"var(--slate-600)", marginBottom:14 }}>{ev.desc}</div>}
            <div style={{ display:"flex", gap:16, marginBottom:16, padding:"12px 0", borderTop:"1px solid var(--slate-100)" }}>
              <div><div style={{fontSize:18,fontWeight:800,color:"var(--indigo)"}}>{ev.gifts}</div><div style={{fontSize:11,color:"var(--slate-400)"}}>Gifts</div></div>
              <div><div style={{fontSize:18,fontWeight:800,color:"var(--gold)"}}>₹{ev.amount.toLocaleString("en-IN")}</div><div style={{fontSize:11,color:"var(--slate-400)"}}>Total</div></div>
            </div>
            <div style={{ display:"flex", gap:8 }}>
              <button className="btn btn-sm btn-indigo" style={{ flex:1, justifyContent:"center" }}>View Gifts</button>
              <button className="btn btn-sm btn-danger" onClick={() => deleteEvent(ev.id)}>🗑</button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="empty" style={{ gridColumn: "1 / -1" }}>
            <div className="empty-icon">📅</div>
            <div className="empty-title">No events yet</div>
            <div className="empty-sub">Create your first event to start tracking gifts</div>
            <button className="btn btn-primary btn-md" onClick={() => setShowComingSoon(true)}>+ Create Event</button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── GIFTS ───────────────────────────────────────────────────────────────────
function GiftModal({ events, guests, onClose, onSave }) {
  const [form, setForm] = useState({ eventId:"", guest:"", relation:"Friend", amount:"", method:"Cash", notes:"" });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-title">Record New Gift</div>
        <div className="modal-sub">Add a gift contribution to an event</div>
        <div className="form-group"><label className="form-label">Event *</label>
          <select className="form-select" value={form.eventId} onChange={e => set("eventId", e.target.value)}>
            <option value="">Select event…</option>
            {events.map(ev => <option key={ev.id} value={ev.id}>{ev.name}</option>)}
          </select>
        </div>
        <div className="grid-2">
          <div className="form-group"><label className="form-label">Guest Name *</label><input className="form-input" placeholder="Sharma Family" value={form.guest} onChange={e => set("guest", e.target.value)} /></div>
          <div className="form-group"><label className="form-label">Relation</label>
            <select className="form-select" value={form.relation} onChange={e => set("relation", e.target.value)}>
              {["Friend","Uncle","Aunty","Relative","Neighbour","Colleague","Other"].map(r => <option key={r}>{r}</option>)}
            </select>
          </div>
        </div>
        <div className="grid-2">
          <div className="form-group"><label className="form-label">Amount (₹) *</label><input className="form-input" type="number" placeholder="11000" value={form.amount} onChange={e => set("amount", e.target.value)} /></div>
          <div className="form-group"><label className="form-label">Payment Method</label>
            <select className="form-select" value={form.method} onChange={e => set("method", e.target.value)}>
              {["Cash","UPI","Bank Transfer","Cheque","Gift Item"].map(m => <option key={m}>{m}</option>)}
            </select>
          </div>
        </div>
        <div className="form-group"><label className="form-label">Notes</label><textarea className="form-textarea" placeholder="Any notes about this gift…" value={form.notes} onChange={e => set("notes", e.target.value)} /></div>
        <div className="modal-actions">
          <button className="btn btn-sm" style={{background:"var(--slate-100)",color:"var(--slate-600)"}} onClick={onClose}>Cancel</button>
          <button className="btn btn-primary btn-sm" onClick={() => {
            if (!form.eventId || !form.guest || !form.amount) return;
            const ev = events.find(e => e.id === form.eventId);
            onSave({ ...form, eventName: ev?.name, date: new Date().toISOString().slice(0,10) });
            onClose();
          }}>Record Gift</button>
        </div>
      </div>
    </div>
  );
}

function Gifts() {
  const { gifts, events, guests, addGift, deleteGift } = useApp();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const methods = ["All", "Cash", "UPI", "Bank Transfer", "Cheque", "Gift Item"];
  const filtered = gifts.filter(g => {
    const matchSearch = g.guest.toLowerCase().includes(search.toLowerCase()) || g.eventName.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "All" || g.method === filter;
    return matchSearch && matchFilter;
  });

  const total = filtered.reduce((s, g) => s + Number(g.amount), 0);

  return (
    <div>
      {showModal && <GiftModal events={events} guests={guests} onClose={() => setShowModal(false)} onSave={addGift} />}
      <div className="page-header">
        <div className="page-header-row">
          <div>
            <h1 className="page-title">Gifts</h1>
            <p className="page-sub">{gifts.length} gifts · Total ₹{gifts.reduce((s,g)=>s+Number(g.amount),0).toLocaleString("en-IN")}</p>
          </div>
          <button className="btn btn-primary btn-md" onClick={() => setShowComingSoon(true)}>+ Record Gift</button>
        </div>
      </div>
      <div className="search-bar">
        <span>🔍</span>
        <input placeholder="Search by guest or event…" value={search} onChange={e => setSearch(e.target.value)} />
        <select style={{ border:"none", outline:"none", background:"transparent", fontSize:14, color:"var(--slate-600)", cursor:"pointer" }} value={filter} onChange={e => setFilter(e.target.value)}>
          {methods.map(m => <option key={m}>{m}</option>)}
        </select>
      </div>
      {filtered.length > 0 && (
        <div style={{ display:"flex", gap:12, marginBottom:16 }}>
          <div style={{ background:"white", border:"1px solid var(--slate-200)", borderRadius:10, padding:"10px 16px" }}>
            <span style={{fontSize:12,color:"var(--slate-400)"}}>Showing </span>
            <b style={{color:"var(--indigo)"}}>{filtered.length}</b>
            <span style={{fontSize:12,color:"var(--slate-400)"}}> gifts · Total </span>
            <b style={{color:"var(--gold)"}}>₹{total.toLocaleString("en-IN")}</b>
          </div>
        </div>
      )}
      <div className="table-card">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Guest</th><th>Event</th><th>Amount</th><th>Method</th><th>Notes</th><th>Date</th><th></th></tr></thead>
            <tbody>
              {filtered.map(g => (
                <tr key={g.id}>
                  <td><b>{g.guest}</b><br/><span style={{fontSize:11,color:"var(--slate-400)"}}>{g.relation}</span></td>
                  <td style={{fontSize:13}}>{g.eventName}</td>
                  <td><b style={{color:"var(--indigo)"}}>₹{Number(g.amount).toLocaleString("en-IN")}</b></td>
                  <td><span className={`badge ${PAYMENT_COLORS[g.method] || "badge-gray"}`}>{g.method}</span></td>
                  <td style={{fontSize:12,color:"var(--slate-400)",maxWidth:160}}>{g.notes}</td>
                  <td style={{fontSize:12,color:"var(--slate-400)"}}>{g.date}</td>
                  <td><button className="btn btn-danger btn-sm" onClick={() => deleteGift(g.id)}>✕</button></td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={7}><div className="empty"><div className="empty-icon">🎁</div><div className="empty-title">No gifts found</div></div></td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── GUESTS ──────────────────────────────────────────────────────────────────
function Guests() {
  const { guests, gifts, addGuest } = useApp();
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ name:"", relation:"Friend", phone:"", email:"" });

  const filtered = guests.filter(g => g.name.toLowerCase().includes(search.toLowerCase()) || g.relation.toLowerCase().includes(search.toLowerCase()));

  const guestGifts = (name) => gifts.filter(g => g.guest === name);

  return (
    <div>
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-title">Add Guest</div>
            <div className="modal-sub">Add a guest to your master contact list</div>
            {["name","phone","email"].map(k => (
              <div className="form-group" key={k}>
                <label className="form-label">{k.charAt(0).toUpperCase() + k.slice(1)}</label>
                <input className="form-input" value={form[k]} onChange={e => setForm(p => ({...p,[k]:e.target.value}))} />
              </div>
            ))}
            <div className="form-group"><label className="form-label">Relation</label>
              <select className="form-select" value={form.relation} onChange={e => setForm(p => ({...p,relation:e.target.value}))}>
                {["Friend","Uncle","Aunty","Relative","Neighbour","Colleague","Other"].map(r => <option key={r}>{r}</option>)}
              </select>
            </div>
            <div className="modal-actions">
              <button className="btn btn-sm" style={{background:"var(--slate-100)",color:"var(--slate-600)"}} onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary btn-sm" onClick={() => { if(form.name){addGuest(form);setShowModal(false);setForm({name:"",relation:"Friend",phone:"",email:""});} }}>Add Guest</button>
            </div>
          </div>
        </div>
      )}
      <div className="page-header">
        <div className="page-header-row">
          <div><h1 className="page-title">Guests</h1><p className="page-sub">{guests.length} guests in your network</p></div>
          <button className="btn btn-primary btn-md" onClick={() => setShowComingSoon(true)}>+ Add Guest</button>
        </div>
      </div>
      <div className="search-bar">
        <span>🔍</span>
        <input placeholder="Search guests…" value={search} onChange={e => setSearch(e.target.value)} />
      </div>
      <div className="grid-3">
        {filtered.map(g => {
          const gg = guestGifts(g.name);
          return (
            <div className="guest-card" key={g.id}>
              <div className="guest-avatar">{g.name[0]}</div>
              <div style={{fontSize:17,fontWeight:700,color:"var(--indigo)",marginBottom:2}}>{g.name}</div>
              <div style={{fontSize:13,color:"var(--slate-400)",marginBottom:12}}>{g.relation} {g.phone ? `· ${g.phone}` : ""}</div>
              <div style={{display:"flex",gap:16,padding:"10px 0",borderTop:"1px solid var(--slate-100)",marginBottom:12}}>
                <div><div style={{fontSize:18,fontWeight:800,color:"var(--gold)"}}>₹{g.totalAmount.toLocaleString("en-IN")}</div><div style={{fontSize:11,color:"var(--slate-400)"}}>Total Given</div></div>
                <div><div style={{fontSize:18,fontWeight:800,color:"var(--indigo)"}}>{gg.length || g.events}</div><div style={{fontSize:11,color:"var(--slate-400)"}}>Gifts</div></div>
              </div>
              <div style={{fontSize:12,color:"var(--slate-600)"}}>
                {gg.slice(0,2).map(gift => (
                  <div key={gift.id} style={{display:"flex",justifyContent:"space-between",padding:"4px 0",borderBottom:"1px solid var(--slate-100)"}}>
                    <span>{gift.eventName?.split(" ").slice(0,2).join(" ")}</span>
                    <span style={{fontWeight:600,color:"var(--indigo)"}}>₹{Number(gift.amount).toLocaleString("en-IN")}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && <div className="empty" style={{gridColumn:"1/-1"}}><div className="empty-icon">👥</div><div className="empty-title">No guests found</div><div className="empty-sub">Add guests to track their contribution history</div></div>}
      </div>
    </div>
  );
}

// ─── ANALYTICS ───────────────────────────────────────────────────────────────
function Analytics() {
  const { gifts, events, guests } = useApp();
  const totalAmount = gifts.reduce((s,g)=>s+Number(g.amount),0);
  const avgAmount = gifts.length ? Math.round(totalAmount/gifts.length) : 0;
  const topGuest = guests.sort((a,b)=>b.totalAmount-a.totalAmount)[0];
  const methodCounts = {};
  gifts.forEach(g => { methodCounts[g.method] = (methodCounts[g.method]||0) + 1; });
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const monthlyData = months.map((_, i) => gifts.filter(g => new Date(g.date).getMonth() === i).reduce((s,g)=>s+Number(g.amount),0));
  const eventData = events.map(e => e.amount);
  const eventLabels = events.map(e => e.name.split(" ").slice(0,2).join(" "));

  return (
    <div>
      <div className="page-header"><h1 className="page-title">Analytics</h1><p className="page-sub">Insights across all your events</p></div>
      <div className="stats-grid">
        {[
          {label:"Total Received",value:"₹"+totalAmount.toLocaleString("en-IN"),icon:"💰"},
          {label:"Avg Gift Amount",value:"₹"+avgAmount.toLocaleString("en-IN"),icon:"📊"},
          {label:"Top Contributor",value:topGuest?.name||"—",icon:"🏆"},
          {label:"Most Used Method",value:Object.entries(methodCounts).sort((a,b)=>b[1]-a[1])[0]?.[0]||"—",icon:"💳"},
        ].map(s => (
          <div className="stat-card" key={s.label}>
            <div className="stat-label">{s.label}</div>
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-value" style={{fontSize:s.label.includes("Contributor")||s.label.includes("Method")?16:28}}>{s.value}</div>
          </div>
        ))}
      </div>
      <div className="grid-2">
        <div className="chart-card">
          <div className="chart-title">Monthly Gift Trends</div>
          <BarChart data={monthlyData} labels={months.map(m=>m.slice(0,3))} />
        </div>
        <div className="chart-card">
          <div className="chart-title">Event Comparison</div>
          <BarChart data={eventData} labels={eventLabels} />
        </div>
      </div>
      <div className="grid-2">
        <div className="chart-card">
          <div className="chart-title">Payment Methods</div>
          {Object.entries(methodCounts).map(([m,c]) => (
            <div key={m} style={{display:"flex",alignItems:"center",gap:12,marginBottom:12}}>
              <div style={{flex:1}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                  <span style={{fontSize:13,fontWeight:600}}>{m}</span>
                  <span style={{fontSize:13,color:"var(--slate-400)"}}>{c} gift{c!==1?"s":""}</span>
                </div>
                <div style={{height:6,background:"var(--slate-100)",borderRadius:3}}>
                  <div style={{height:"100%",width:`${(c/gifts.length)*100}%`,background:"linear-gradient(90deg,var(--indigo-light),var(--gold))",borderRadius:3}} />
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="chart-card">
          <div className="chart-title">Relationship Breakdown</div>
          {Object.entries(gifts.reduce((acc,g)=>{acc[g.relation]=(acc[g.relation]||0)+Number(g.amount);return acc;},{})).map(([r,a]) => (
            <div key={r} style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:"1px solid var(--slate-100)"}}>
              <span style={{fontSize:14,fontWeight:500}}>{r}</span>
              <span style={{fontSize:14,fontWeight:700,color:"var(--gold)"}}>₹{a.toLocaleString("en-IN")}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── AI INSIGHTS ─────────────────────────────────────────────────────────────
function AIInsights() {
  const { isPremium, guests, gifts, setPage } = useApp();
  const [selectedGuest, setSelectedGuest] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  if (!isPremium) return (
    <div>
      <div className="page-header"><h1 className="page-title">AI Gift Insights</h1></div>
      <PremiumGate feature="AI Gift Recommendations" />
    </div>
  );

  const runAI = async () => {
    if (!selectedGuest) return;
    setLoading(true);
    setResult(null);
    const guest = guests.find(g => g.id === selectedGuest);
    const guestGifts = gifts.filter(g => g.guest === guest.name);
    const total = guestGifts.reduce((s,g)=>s+Number(g.amount),0);
    const history = guestGifts.map(g => `${g.eventName}: ₹${Number(g.amount).toLocaleString("en-IN")}`).join(", ");

    const prompt = `You are a cultural gift advisor for Indian families. Analyze this guest's gift history and provide a structured recommendation.

Guest: ${guest.name}
Relationship: ${guest.relation}
Gift History: ${history || "No previous gifts"}
Total Contributions: ₹${total.toLocaleString("en-IN")}
Number of Events: ${guestGifts.length}

Respond in this exact JSON format only, no markdown:
{
  "suggestedAmount": 15000,
  "range": "₹13,000 – ₹18,000",
  "reason": "Based on their consistent giving pattern...",
  "insight": "The Sharma family has been a steady supporter...",
  "relationship": "Strong family bond with consistent reciprocity expected"
}`;

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 1000,
          messages: [{ role: "user", content: prompt }]
        })
      });
      const data = await response.json();
      const text = data.content?.map(c => c.text || "").join("") || "";
      try {
        const clean = text.replace(/```json|```/g, "").trim();
        const parsed = JSON.parse(clean);
        setResult({ ...parsed, guestName: guest.name, guestRelation: guest.relation, total, history: guestGifts });
      } catch {
        setResult({ suggestedAmount: Math.round(total * 1.1), range: `₹${Math.round(total*0.9).toLocaleString("en-IN")} – ₹${Math.round(total*1.2).toLocaleString("en-IN")}`, reason: "Based on historical contributions and relationship depth.", insight: text, relationship: guest.relation, guestName: guest.name, guestRelation: guest.relation, total, history: guestGifts });
      }
    } catch (e) {
      const suggestedAmount = Math.round(total * 1.1) || 11000;
      setResult({ suggestedAmount, range: `₹${Math.round(suggestedAmount*0.85).toLocaleString("en-IN")} – ₹${Math.round(suggestedAmount*1.15).toLocaleString("en-IN")}`, reason: "Based on contribution history and relationship type, we suggest matching or exceeding past amounts to maintain reciprocity.", insight: `${guest.name} has contributed across ${guestGifts.length} event(s) with total of ₹${total.toLocaleString("en-IN")}.`, relationship: "Consistent contributor — maintaining reciprocity is culturally important.", guestName: guest.name, guestRelation: guest.relation, total, history: guestGifts });
    }
    setLoading(false);
  };

  return (
    <div>
      <div className="page-header"><h1 className="page-title">AI Gift Insights</h1><p className="page-sub">Powered by Claude AI — get personalized gift recommendations</p></div>
      <div className="ai-card">
        <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:20}}>
          <div style={{width:44,height:44,borderRadius:12,background:"rgba(245,158,11,0.2)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22}}>🤖</div>
          <div><div style={{fontSize:18,fontWeight:700,color:"white"}}>AI Gift Advisor</div><div style={{fontSize:13,color:"rgba(255,255,255,0.5)"}}>Analyzes contribution history to suggest the perfect return gift</div></div>
        </div>
        <div style={{marginBottom:16}}>
          <label style={{display:"block",fontSize:13,fontWeight:600,color:"rgba(255,255,255,0.7)",marginBottom:8}}>Select Guest</label>
          <select className="form-select" value={selectedGuest} onChange={e => setSelectedGuest(e.target.value)} style={{background:"rgba(255,255,255,0.1)",border:"1px solid rgba(255,255,255,0.2)",color:"white",borderRadius:10}}>
            <option value="" style={{color:"var(--slate-800)"}}>Choose a guest…</option>
            {guests.map(g => <option key={g.id} value={g.id} style={{color:"var(--slate-800)"}}>{g.name} ({g.relation})</option>)}
          </select>
        </div>
        <button className="btn btn-primary btn-md" onClick={runAI} disabled={!selectedGuest || loading}>
          {loading ? "⏳ Analyzing…" : "✨ Get AI Recommendation"}
        </button>

        {result && (
          <div className="ai-result">
            <div style={{marginBottom:16}}>
              <div style={{fontSize:12,color:"rgba(255,255,255,0.4)",marginBottom:4}}>SUGGESTED GIFT AMOUNT</div>
              <div className="ai-amount">₹{result.suggestedAmount?.toLocaleString("en-IN")}</div>
              <div className="ai-range">{result.range}</div>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:16}}>
              <div style={{background:"rgba(255,255,255,0.05)",borderRadius:10,padding:14}}>
                <div style={{fontSize:11,color:"rgba(255,255,255,0.4)",marginBottom:4}}>REASON</div>
                <div style={{fontSize:13,color:"rgba(255,255,255,0.8)",lineHeight:1.5}}>{result.reason}</div>
              </div>
              <div style={{background:"rgba(255,255,255,0.05)",borderRadius:10,padding:14}}>
                <div style={{fontSize:11,color:"rgba(255,255,255,0.4)",marginBottom:4}}>RELATIONSHIP INSIGHT</div>
                <div style={{fontSize:13,color:"rgba(255,255,255,0.8)",lineHeight:1.5}}>{result.relationship}</div>
              </div>
            </div>
            <div style={{background:"rgba(255,255,255,0.05)",borderRadius:10,padding:14}}>
              <div style={{fontSize:11,color:"rgba(255,255,255,0.4)",marginBottom:8}}>CONTRIBUTION HISTORY</div>
              {result.history?.length ? result.history.map(g => (
                <div key={g.id} style={{display:"flex",justifyContent:"space-between",fontSize:13,color:"rgba(255,255,255,0.7)",padding:"4px 0",borderBottom:"1px solid rgba(255,255,255,0.06)"}}>
                  <span>{g.eventName}</span><span style={{color:"var(--gold)",fontWeight:700}}>₹{Number(g.amount).toLocaleString("en-IN")}</span>
                </div>
              )) : <div style={{fontSize:13,color:"rgba(255,255,255,0.4)"}}>No prior history</div>}
              <div style={{display:"flex",justifyContent:"space-between",marginTop:8,paddingTop:8,borderTop:"1px solid rgba(255,255,255,0.1)"}}>
                <span style={{fontSize:13,color:"rgba(255,255,255,0.5)"}}>Total contributions</span>
                <span style={{fontSize:15,fontWeight:700,color:"var(--gold)"}}>₹{result.total?.toLocaleString("en-IN")}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── FAMILY SHARING ───────────────────────────────────────────────────────────
function FamilySharing() {
  const { isPremium, setPage, showToast } = useApp();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Viewer");
  const [members, setMembers] = useState([
    { name: "Priya Sharma", email: "priya@family.com", role: "Admin", status: "Active" },
    { name: "Rahul Sharma", email: "rahul@family.com", role: "Viewer", status: "Pending" },
  ]);
  if (!isPremium) return <div><div className="page-header"><h1 className="page-title">Family Sharing</h1></div><PremiumGate feature="Family Sharing" /></div>;
  const invite = () => {
    if (!email) return;
    setMembers(p => [...p, { name: email.split("@")[0], email, role, status: "Pending" }]);
    setEmail(""); showToast("Invitation sent!");
  };
  return (
    <div>
      <div className="page-header"><h1 className="page-title">Family Sharing</h1><p className="page-sub">Collaborate with your family on gift tracking</p></div>
      <div className="grid-2">
        <div className="table-card">
          <div className="table-card-header"><div className="table-card-title">Family Members</div></div>
          <table>
            <thead><tr><th>Member</th><th>Role</th><th>Status</th><th></th></tr></thead>
            <tbody>
              <tr>
                <td><b>You (Owner)</b><br/><span style={{fontSize:11,color:"var(--slate-400)"}}>owner@family.com</span></td>
                <td><span className="badge badge-gold">Owner</span></td>
                <td><span className="badge badge-green">Active</span></td>
                <td></td>
              </tr>
              {members.map(m => (
                <tr key={m.email}>
                  <td><b>{m.name}</b><br/><span style={{fontSize:11,color:"var(--slate-400)"}}>{m.email}</span></td>
                  <td><span className={`badge ${m.role==="Admin"?"badge-blue":"badge-gray"}`}>{m.role}</span></td>
                  <td><span className={`badge ${m.status==="Active"?"badge-green":"badge-purple"}`}>{m.status}</span></td>
                  <td><button className="btn btn-danger btn-sm" onClick={() => setMembers(p=>p.filter(x=>x.email!==m.email))}>✕</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{background:"white",border:"1px solid var(--slate-200)",borderRadius:16,padding:28}}>
          <div style={{fontSize:16,fontWeight:700,color:"var(--indigo)",marginBottom:20}}>Invite Family Member</div>
          <div className="form-group"><label className="form-label">Email Address</label><input className="form-input" type="email" placeholder="family@email.com" value={email} onChange={e=>setEmail(e.target.value)} /></div>
          <div className="form-group"><label className="form-label">Role</label>
            <select className="form-select" value={role} onChange={e=>setRole(e.target.value)}>
              {["Admin","Viewer"].map(r=><option key={r}>{r}</option>)}
            </select>
          </div>
          <div style={{background:"var(--slate-50)",borderRadius:10,padding:14,marginBottom:16}}>
            <div style={{fontSize:12,fontWeight:700,color:"var(--slate-600)",marginBottom:8}}>Permissions</div>
            {[["Owner","Full control — create, edit, delete, manage members"],["Admin","Add and edit gift records"],["Viewer","View-only access to all records"]].map(([r,d])=>(
              <div key={r} style={{display:"flex",gap:8,marginBottom:6}}>
                <span className={`badge ${r==="Owner"?"badge-gold":r==="Admin"?"badge-blue":"badge-gray"}`} style={{flexShrink:0}}>{r}</span>
                <span style={{fontSize:12,color:"var(--slate-600)"}}>{d}</span>
              </div>
            ))}
          </div>
          <button className="btn btn-primary btn-md" style={{width:"100%",justifyContent:"center"}} onClick={invite}>Send Invitation →</button>
        </div>
      </div>
    </div>
  );
}

// ─── EXPORT ──────────────────────────────────────────────────────────────────
function Export() {
  const { isPremium, events, showToast } = useApp();
  if (!isPremium) return <div><div className="page-header"><h1 className="page-title">Export Reports</h1></div><PremiumGate feature="PDF & Excel Export" /></div>;
  const download = (type) => showToast(`${type} export ready! (Demo mode)`);
  return (
    <div>
      <div className="page-header"><h1 className="page-title">Export Reports</h1><p className="page-sub">Download professional reports for your events</p></div>
      <div className="grid-3">
        {[
          {icon:"📄",title:"Event Report PDF",desc:"Full gift list with totals for a specific event",action:"Download PDF"},
          {icon:"📊",title:"Guest Report Excel",desc:"All guest contributions exported as XLSX spreadsheet",action:"Download Excel"},
          {icon:"📋",title:"Contribution Summary",desc:"Complete overview of all gifts across all events",action:"Download PDF"},
        ].map(r => (
          <div key={r.title} style={{background:"white",border:"1px solid var(--slate-200)",borderRadius:16,padding:28,textAlign:"center"}}>
            <div style={{fontSize:40,marginBottom:14}}>{r.icon}</div>
            <div style={{fontSize:16,fontWeight:700,color:"var(--indigo)",marginBottom:8}}>{r.title}</div>
            <div style={{fontSize:13,color:"var(--slate-400)",marginBottom:20,lineHeight:1.6}}>{r.desc}</div>
            <div className="form-group">
              <select className="form-select">
                <option>All Events</option>
                {events.map(e=><option key={e.id}>{e.name}</option>)}
              </select>
            </div>
            <button className="btn btn-indigo btn-md" style={{width:"100%",justifyContent:"center"}} onClick={()=>download(r.action)}>{r.action} ↓</button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── SUBSCRIPTION ────────────────────────────────────────────────────────────
// ─── COMING SOON MODAL ───────────────────────────────────────────────────────
function ComingSoonModal({ onClose }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{maxWidth:460,textAlign:"center"}} onClick={e=>e.stopPropagation()}>
        {/* Animated badge */}
        <div style={{display:"inline-flex",alignItems:"center",gap:8,background:"rgba(245,158,11,0.12)",border:"1px solid rgba(245,158,11,0.35)",borderRadius:100,padding:"6px 18px",fontSize:12,fontWeight:700,color:"var(--gold)",letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:20}}>
          🚀 Launching Soon
        </div>

        <div style={{fontSize:52,marginBottom:12}}>⭐</div>
        <div className="modal-title" style={{textAlign:"center",fontSize:26}}>Premium is Coming Soon!</div>
        <div style={{fontSize:15,color:"var(--slate-500)",lineHeight:1.7,margin:"10px 0 24px"}}>
          We're setting up secure online payments.<br/>
          Premium will be available very soon at just <b style={{color:"var(--indigo)"}}>₹999/year</b>.
        </div>

        {/* Feature pills */}
        <div style={{display:"flex",flexWrap:"wrap",justifyContent:"center",gap:8,marginBottom:28}}>
          {["Unlimited Events","AI Recommendations","PDF & Excel Export","Family Sharing","Zero Ads (Premium)","Priority Support"].map(f=>(
            <div key={f} style={{background:"var(--slate-100)",borderRadius:100,padding:"5px 14px",fontSize:12,fontWeight:600,color:"var(--slate-700)"}}>✓ {f}</div>
          ))}
        </div>

        {/* Price preview */}
        <div style={{background:"linear-gradient(135deg,var(--indigo),var(--indigo-mid))",borderRadius:14,padding:"20px 24px",marginBottom:24,color:"white"}}>
          <div style={{fontSize:13,opacity:0.6,marginBottom:4}}>COMING SOON AT</div>
          <div style={{fontSize:38,fontWeight:900}}>₹999<span style={{fontSize:16,fontWeight:400,opacity:0.6}}>/year</span></div>
          <div style={{fontSize:12,opacity:0.5,marginTop:4}}>That's just ₹83/month</div>
        </div>

        {/* Notify CTA */}
        <div style={{background:"var(--slate-50)",border:"1px solid var(--slate-200)",borderRadius:12,padding:"16px 20px",marginBottom:20}}>
          <div style={{fontSize:13,fontWeight:600,color:"var(--indigo)",marginBottom:4}}>🔔 Want to be notified when it launches?</div>
          <div style={{fontSize:12,color:"var(--slate-500)"}}>Contact us at <b>support@giftbook.app</b> and we'll email you the moment payments go live.</div>
        </div>

        <button className="btn btn-indigo btn-md" style={{width:"100%",justifyContent:"center"}} onClick={onClose}>
          Got it, I'll check back soon
        </button>
      </div>
    </div>
  );
}

function Subscription() {
  const { isPremium, setShowComingSoon } = useApp();

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Subscription</h1>
        <p className="page-sub">Manage your GiftBook plan</p>
      </div>

      {/* Current plan card */}
      <div style={{background:"white",border:"1px solid var(--slate-200)",borderRadius:16,padding:28,marginBottom:24,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <div>
          <div style={{fontSize:16,fontWeight:700,color:"var(--indigo)",marginBottom:4}}>
            Current Plan: <span style={{color:isPremium?"var(--gold)":"var(--slate-400)"}}>{isPremium?"Premium ⭐":"Free"}</span>
          </div>
          <div style={{fontSize:14,color:"var(--slate-400)"}}>{isPremium?"Active · Premium plan":"3 events max · No AI features"}</div>
        </div>
        <span className={`badge ${isPremium?"badge-green":"badge-gray"}`} style={{fontSize:13,padding:"6px 14px"}}>{isPremium?"Active":"Free Tier"}</span>
      </div>

      {!isPremium && (
        <>
          {/* Coming Soon banner */}
          <div style={{background:"linear-gradient(135deg,#FEF3C7,#FDE68A)",border:"2px solid var(--gold)",borderRadius:16,padding:"20px 28px",marginBottom:24,display:"flex",alignItems:"center",gap:16}}>
            <div style={{fontSize:36,flexShrink:0}}>🚀</div>
            <div style={{flex:1}}>
              <div style={{fontSize:16,fontWeight:800,color:"var(--gold-dim)",marginBottom:4}}>Premium Payments — Coming Soon!</div>
              <div style={{fontSize:13,color:"#92400E",lineHeight:1.6}}>We're setting up secure online payments. Premium features will be available very soon. Click below to learn more and get notified.</div>
            </div>
            <button className="btn btn-primary btn-md" style={{flexShrink:0}} onClick={() => setShowComingSoon(true)}>
              Learn More →
            </button>
          </div>

          {/* Premium feature showcase */}
          <div style={{background:"linear-gradient(135deg,var(--indigo),var(--indigo-mid))",borderRadius:20,padding:40,color:"white",textAlign:"center",marginBottom:24}}>
            <div style={{display:"inline-flex",alignItems:"center",gap:8,background:"rgba(245,158,11,0.2)",border:"1px solid rgba(245,158,11,0.4)",borderRadius:100,padding:"6px 18px",fontSize:12,fontWeight:700,color:"var(--gold)",letterSpacing:"0.06em",marginBottom:20}}>
              🚀 LAUNCHING SOON
            </div>
            <div style={{fontFamily:"var(--display)",fontSize:30,fontWeight:900,marginBottom:8}}>GiftBook Premium</div>
            <div style={{fontSize:16,color:"rgba(255,255,255,0.6)",marginBottom:24}}>Unlock everything — AI, exports, family sharing & more</div>
            <div style={{fontSize:52,fontWeight:900,marginBottom:4}}>₹999<span style={{fontSize:20,fontWeight:400,opacity:0.6}}>/year</span></div>
            <div style={{fontSize:14,color:"rgba(255,255,255,0.5)",marginBottom:32}}>Just ₹83/month · Cancel anytime</div>

            <div style={{display:"flex",flexWrap:"wrap",justifyContent:"center",gap:10,marginBottom:32}}>
              {["Unlimited Events","AI Gift Recommendations","PDF & Excel Export","Family Sharing (3 members)","Zero Ads","Priority Support"].map(f=>(
                <div key={f} style={{background:"rgba(255,255,255,0.1)",border:"1px solid rgba(255,255,255,0.15)",borderRadius:100,padding:"6px 16px",fontSize:13}}>✓ {f}</div>
              ))}
            </div>

            <button className="btn btn-primary btn-xl" style={{fontSize:17,padding:"15px 40px",opacity:0.95}} onClick={() => setShowComingSoon(true)}>
              🔔 Notify Me When Available
            </button>
            <div style={{fontSize:12,color:"rgba(255,255,255,0.35)",marginTop:12}}>
              Online payments launching very soon
            </div>
          </div>

          {/* What you get comparison */}
          <div className="grid-2">
            {[
              { plan:"Free", color:"var(--slate-600)", items:["✅ Up to 3 Events","✅ Unlimited Gifts","✅ Guest History","✅ Basic Analytics","❌ AI Recommendations","❌ PDF / Excel Export","❌ Family Sharing","❌ AI Recommendations"] },
              { plan:"Premium ⭐", color:"var(--gold-dim)", items:["✅ Unlimited Events","✅ Unlimited Gifts","✅ Guest History","✅ Advanced Analytics","✅ AI Recommendations","✅ PDF & Excel Export","✅ Family Sharing","✅ Zero Ads"] },
            ].map(({ plan, color, items }) => (
              <div key={plan} style={{background:"white",border:"1px solid var(--slate-200)",borderRadius:14,padding:24}}>
                <div style={{fontSize:16,fontWeight:700,color,marginBottom:16}}>{plan}</div>
                {items.map(item => (
                  <div key={item} style={{fontSize:13,color:"var(--slate-600)",padding:"5px 0",borderBottom:"1px solid var(--slate-100)"}}>{item}</div>
                ))}
              </div>
            ))}
          </div>
        </>
      )}

      {isPremium && (
        <div style={{textAlign:"center",padding:"60px 24px"}}>
          <div style={{fontSize:56,marginBottom:16}}>🎉</div>
          <div style={{fontFamily:"var(--display)",fontSize:26,fontWeight:900,color:"var(--indigo)",marginBottom:8}}>You're on Premium!</div>
          <div style={{fontSize:15,color:"var(--slate-400)"}}>All features unlocked. Thank you for supporting GiftBook.</div>
        </div>
      )}
    </div>
  );
}

// ─── ROUTER ──────────────────────────────────────────────────────────────────
function AppContent() {
  const { user, page, showComingSoon, setShowComingSoon } = useApp();

  if (!user) {
    return (
      <>
        <Nav />
        {showComingSoon && <ComingSoonModal onClose={() => setShowComingSoon(false)} />}
        {page === "login" && <LoginPage />}
        {page === "register" && <RegisterPage />}
        {page !== "login" && page !== "register" && <Landing />}
        <Toast />
      </>
    );
  }

  const pageMap = {
    dashboard:    <Dashboard />,
    events:       <Events />,
    gifts:        <Gifts />,
    guests:       <Guests />,
    analytics:    <Analytics />,
    ai:           <AIInsights />,
    family:       <FamilySharing />,
    export:       <Export />,
    subscription: <Subscription />,
  };

  return (
    <>
      <Nav />
      {showComingSoon && <ComingSoonModal onClose={() => setShowComingSoon(false)} />}
      <div className="app-layout">
        <Sidebar />
        <div className="main-content">
          {pageMap[page] || <Dashboard />}
        </div>
      </div>
      <Toast />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <style>{css}</style>
      <div className="app">
        <AppContent />
      </div>
    </AppProvider>
  );
}
