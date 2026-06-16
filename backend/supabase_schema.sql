-- ================================================================
--  GiftBook — Supabase SQL Schema
--  Run this entire file in: Supabase Dashboard → SQL Editor → Run
-- ================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── USERS ──────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  firebase_uid      TEXT UNIQUE NOT NULL,
  name              TEXT NOT NULL,
  email             TEXT UNIQUE NOT NULL,
  photo_url         TEXT,
  phone             TEXT DEFAULT '',
  subscription_type TEXT DEFAULT 'free' CHECK (subscription_type IN ('free','premium')),
  is_admin          BOOLEAN DEFAULT FALSE,
  is_banned         BOOLEAN DEFAULT FALSE,
  last_login        TIMESTAMPTZ DEFAULT NOW(),
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

-- ── SUBSCRIPTIONS ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS subscriptions (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID REFERENCES users(id) ON DELETE CASCADE,
  plan        TEXT DEFAULT 'free' CHECK (plan IN ('free','premium')),
  status      TEXT DEFAULT 'active' CHECK (status IN ('active','cancelled','expired')),
  start_date  TIMESTAMPTZ DEFAULT NOW(),
  expiry_date TIMESTAMPTZ,
  payment_id  TEXT,
  order_id    TEXT,
  amount      NUMERIC DEFAULT 0,
  auto_renew  BOOLEAN DEFAULT TRUE,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ── EVENTS ──────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS events (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id      UUID REFERENCES users(id) ON DELETE CASCADE,
  event_name   TEXT NOT NULL,
  event_type   TEXT DEFAULT 'Other' CHECK (event_type IN ('Wedding','Engagement','Birthday','Housewarming','Baby Shower','Religious Event','Other')),
  event_date   DATE NOT NULL,
  location     TEXT DEFAULT '',
  description  TEXT DEFAULT '',
  is_archived  BOOLEAN DEFAULT FALSE,
  total_gifts  INTEGER DEFAULT 0,
  total_amount NUMERIC DEFAULT 0,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ── GUESTS ──────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS guests (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id      UUID REFERENCES users(id) ON DELETE CASCADE,
  name         TEXT NOT NULL,
  relation     TEXT DEFAULT 'Friend' CHECK (relation IN ('Friend','Uncle','Aunty','Relative','Neighbour','Colleague','Other')),
  phone        TEXT DEFAULT '',
  email        TEXT DEFAULT '',
  notes        TEXT DEFAULT '',
  total_amount NUMERIC DEFAULT 0,
  gift_count   INTEGER DEFAULT 0,
  event_count  INTEGER DEFAULT 0,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ── GIFTS ───────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS gifts (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id       UUID REFERENCES events(id) ON DELETE CASCADE,
  guest_id       UUID REFERENCES guests(id) ON DELETE SET NULL,
  user_id        UUID REFERENCES users(id) ON DELETE CASCADE,
  guest_name     TEXT NOT NULL,
  relation       TEXT DEFAULT 'Friend',
  amount         NUMERIC NOT NULL DEFAULT 0,
  payment_method TEXT DEFAULT 'Cash' CHECK (payment_method IN ('Cash','UPI','Bank Transfer','Cheque','Gift Item')),
  notes          TEXT DEFAULT '',
  gift_date      DATE DEFAULT CURRENT_DATE,
  created_at     TIMESTAMPTZ DEFAULT NOW(),
  updated_at     TIMESTAMPTZ DEFAULT NOW()
);

-- ── FAMILY MEMBERS ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS family_members (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id     UUID REFERENCES users(id) ON DELETE CASCADE,
  member_id    UUID REFERENCES users(id) ON DELETE SET NULL,
  email        TEXT NOT NULL,
  name         TEXT DEFAULT '',
  role         TEXT DEFAULT 'viewer' CHECK (role IN ('admin','viewer')),
  status       TEXT DEFAULT 'pending' CHECK (status IN ('pending','active','revoked')),
  invite_token TEXT,
  invited_at   TIMESTAMPTZ DEFAULT NOW(),
  accepted_at  TIMESTAMPTZ,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(owner_id, email)
);

-- ── INDEXES ──────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_events_user_id    ON events(user_id);
CREATE INDEX IF NOT EXISTS idx_events_date        ON events(event_date DESC);
CREATE INDEX IF NOT EXISTS idx_gifts_event_id     ON gifts(event_id);
CREATE INDEX IF NOT EXISTS idx_gifts_user_id      ON gifts(user_id);
CREATE INDEX IF NOT EXISTS idx_gifts_guest_id     ON gifts(guest_id);
CREATE INDEX IF NOT EXISTS idx_guests_user_id     ON guests(user_id);
CREATE INDEX IF NOT EXISTS idx_family_owner_id    ON family_members(owner_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_user ON subscriptions(user_id);

-- ── AUTO-UPDATE updated_at ────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER users_updated_at         BEFORE UPDATE ON users         FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE OR REPLACE TRIGGER events_updated_at        BEFORE UPDATE ON events        FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE OR REPLACE TRIGGER guests_updated_at        BEFORE UPDATE ON guests        FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE OR REPLACE TRIGGER gifts_updated_at         BEFORE UPDATE ON gifts         FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE OR REPLACE TRIGGER subscriptions_updated_at BEFORE UPDATE ON subscriptions FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ── AUTO-UPDATE event totals when a gift is added/changed/deleted ──
CREATE OR REPLACE FUNCTION sync_event_totals()
RETURNS TRIGGER AS $$
DECLARE eid UUID;
BEGIN
  eid := COALESCE(NEW.event_id, OLD.event_id);
  UPDATE events SET
    total_gifts  = (SELECT COUNT(*)   FROM gifts WHERE event_id = eid),
    total_amount = (SELECT COALESCE(SUM(amount),0) FROM gifts WHERE event_id = eid)
  WHERE id = eid;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER gifts_sync_event
AFTER INSERT OR UPDATE OR DELETE ON gifts
FOR EACH ROW EXECUTE FUNCTION sync_event_totals();

-- ── AUTO-UPDATE guest totals ──────────────────────────────────────
CREATE OR REPLACE FUNCTION sync_guest_totals()
RETURNS TRIGGER AS $$
DECLARE gid UUID;
BEGIN
  gid := COALESCE(NEW.guest_id, OLD.guest_id);
  IF gid IS NOT NULL THEN
    UPDATE guests SET
      gift_count   = (SELECT COUNT(*)   FROM gifts WHERE guest_id = gid),
      total_amount = (SELECT COALESCE(SUM(amount),0) FROM gifts WHERE guest_id = gid),
      event_count  = (SELECT COUNT(DISTINCT event_id) FROM gifts WHERE guest_id = gid)
    WHERE id = gid;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER gifts_sync_guest
AFTER INSERT OR UPDATE OR DELETE ON gifts
FOR EACH ROW EXECUTE FUNCTION sync_guest_totals();

-- ── ROW LEVEL SECURITY (recommended for production) ───────────────
-- Disable RLS since we use Service Role Key on the backend (full access)
ALTER TABLE users          DISABLE ROW LEVEL SECURITY;
ALTER TABLE events         DISABLE ROW LEVEL SECURITY;
ALTER TABLE gifts          DISABLE ROW LEVEL SECURITY;
ALTER TABLE guests         DISABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions  DISABLE ROW LEVEL SECURITY;
ALTER TABLE family_members DISABLE ROW LEVEL SECURITY;
