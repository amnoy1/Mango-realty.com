-- Run this in Supabase SQL Editor (Amir, 2026-11-12)
--
-- Three new per-property fields, kept as their own columns on purpose and NOT
-- inside `features`: nir-buyers-agent passes the whole `features` JSON to the
-- model, so anything in there is something Nir can see and say.
--
--   video_url          a link (YouTube / Drive). Not shown on the site yet;
--                      saved so Nir 2 can send it when a lead asks.
--   floor_plan_url     the floor plan (תשריט) image, uploaded like the photos.
--                      Shown on the property page only when set. Today's Nir
--                      reads this one column: when it is set, the opening asks
--                      for name + phone "ואעביר לך תמונות מקצועיות ותשריט" and
--                      the plan goes out with the photos.
--   price_flexibility  internal note, admin only. Never shown on the site and
--                      never read by Nir (Amir: until he decides otherwise).
--
-- Entry date (תאריך כניסה) lives in `features.entry_date` like condition and
-- year_built: a plain fact of the listing, fine for Nir to answer from.
--
-- Also: broker_collaborations.ask_broker, "לשאול את המתווך" - a detail the lead
-- asked about a partner broker's listing that we don't have, so Amir can ask
-- the broker and get back to the lead. Shown and edited in the dashboard's
-- "נכסי מתווכים" tab.
--
-- Idempotent.

ALTER TABLE properties
  ADD COLUMN IF NOT EXISTS video_url TEXT,
  ADD COLUMN IF NOT EXISTS floor_plan_url TEXT,
  ADD COLUMN IF NOT EXISTS price_flexibility TEXT;

ALTER TABLE broker_collaborations
  ADD COLUMN IF NOT EXISTS ask_broker TEXT;
