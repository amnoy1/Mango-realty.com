// Market statistics from the live WhatsApp listings table (whatsapp_properties):
// properties offered for sale right now by Mango and partner offices.
//
// Rules (Amir, 2026-11-30):
// - Aggregates only. No single listing, address, broker name or phone ever
//   leaves this file - those columns are never even selected.
// - Asking prices, not deal prices. The page must say so.
// - No min/max (in a small neighborhood the top price points at one specific
//   penthouse) and no price drops / previous_price (never reveal seller-side
//   pressure).
// - Average (mean), not median (Amir, 2026-12-01).
// - A figure is shown only when it rests on at least MIN_SAMPLE listings.
// - Same freshness as Nir's public search: seen in the groups in the last 60 days.
//
// Cost: plain database reads, no model calls. Pages using this revalidate
// every 300s, so at most one read per page per 5 minutes, only when visited.
import { createAdminClient } from "./supabase/server";

export const MIN_SAMPLE = 5;
const FRESH_DAYS = 60;
const MIN_PRICE = 500_000; // below this it is a typo or a rental, not a sale
const NON_RESIDENTIAL = new Set(["מגרש", "מחסן", "חנות", "משרד", "חניה"]);
// The per-room table is apartments only (Amir, 2026-12-01): houses and villas
// often arrive with a wrong room count and pull a room bucket up.
const HOUSES = new Set(["בית", "וילה", "קוטג'", "קוטג", "בית פרטי", "דו משפחתי", "דו-משפחתי", "חד משפחתי", "משק"]);

export interface RoomStat { label: string; count: number; average: number | null }
export interface MarketStats {
  count: number;              // fresh residential listings with a price
  average: number | null;     // average asking price (null if count < MIN_SAMPLE)
  averagePerSqm: number | null;
  byRooms: RoomStat[];        // only buckets that reach MIN_SAMPLE
  asOf: string;               // "23 בדצמבר 2026", see asOfHe
}

interface Row { city: string | null; neighborhood: string | null; property_type: string | null; price: number | null; rooms: number | null; area_sqm: number | null; last_seen_date: string | null }

function mean(xs: number[]): number | null {
  if (!xs.length) return null;
  return Math.round(xs.reduce((a, b) => a + b, 0) / xs.length);
}

// Whole rooms only (Amir, 2026-12-01): a 3.5 counts with the 3s, and so on.
// Under 3 rooms is left out of the table (still in the overall average).
const BUCKETS: { label: string; test: (r: number) => boolean }[] = [
  { label: "3 חדרים",       test: (r) => r >= 3 && r < 4 },
  { label: "4 חדרים",       test: (r) => r >= 4 && r < 5 },
  { label: "5 חדרים",       test: (r) => r >= 5 && r < 6 },
  { label: "6 חדרים ומעלה", test: (r) => r >= 6 },
];

function compute(rows: Row[], asOf: string): MarketStats {
  const prices = rows.map((r) => r.price!);
  const perSqm = rows.filter((r) => r.area_sqm && r.area_sqm >= 30).map((r) => r.price! / r.area_sqm!);
  const byRooms: RoomStat[] = [];
  for (const b of BUCKETS) {
    const inB = rows.filter((r) => r.rooms != null && b.test(r.rooms) && !HOUSES.has(r.property_type!)).map((r) => r.price!);
    if (inB.length >= MIN_SAMPLE) byRooms.push({ label: b.label, count: inB.length, average: mean(inB) });
  }
  return {
    asOf,
    count: rows.length,
    average: rows.length >= MIN_SAMPLE ? mean(prices) : null,
    averagePerSqm: perSqm.length >= MIN_SAMPLE ? Math.round(mean(perSqm)! / 100) * 100 : null,
    byRooms,
  };
}

async function freshRows(city: string): Promise<Row[]> {
  try {
    const since = new Date(Date.now() - FRESH_DAYS * 86_400_000).toISOString().slice(0, 10);
    const db = await createAdminClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data } = await (db as any)
      .from("whatsapp_properties")
      .select("city, neighborhood, property_type, price, rooms, area_sqm, last_seen_date")
      .eq("city", city)
      .gte("last_seen_date", since)
      .limit(5000);
    return ((data as Row[]) || []).filter(
      (r) => r.price && r.price >= MIN_PRICE && r.property_type && !NON_RESIDENTIAL.has(r.property_type),
    );
  } catch (e) {
    console.error("[market-stats]", e);
    return [];
  }
}

/** City-wide stats, a per-neighborhood listing count, and the same stats per neighborhood. */
export async function getCityStats(city: string): Promise<{ city: MarketStats; counts: Record<string, number>; hoods: Record<string, MarketStats> }> {
  const rows = await freshRows(city);
  const asOf = asOfHe(rows.map((r) => r.last_seen_date));
  const groups: Record<string, Row[]> = {};
  for (const r of rows) if (r.neighborhood) (groups[r.neighborhood] ||= []).push(r);
  const counts: Record<string, number> = {};
  const hoods: Record<string, MarketStats> = {};
  for (const [name, list] of Object.entries(groups)) { counts[name] = list.length; hoods[name] = compute(list, asOf); }
  return { city: compute(rows, asOf), counts, hoods };
}

export async function getNeighborhoodStats(city: string, neighborhood: string): Promise<MarketStats> {
  const rows = await freshRows(city);
  // Freshness is judged on the whole city: a quiet neighborhood is not a stopped feed.
  return compute(rows.filter((r) => r.neighborhood === neighborhood), asOfHe(rows.map((r) => r.last_seen_date)));
}

/**
 * The "נכון ל-" date shown next to every price (Amir, 2026-12-23): today, as long
 * as listings keep coming in. If the WhatsApp feed has been silent for more than
 * STALE_DAYS, the date of the last listing seen instead, so the page never claims
 * old prices are from today.
 */
const STALE_DAYS = 3;
export function asOfHe(seen: (string | null)[], now = new Date()): string {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jerusalem" }).format(now); // YYYY-MM-DD
  const last = seen.reduce<string>((m, d) => (d && d.slice(0, 10) > m ? d.slice(0, 10) : m), "");
  const silentDays = last ? (Date.parse(today) - Date.parse(last)) / 86_400_000 : 0;
  const day = silentDays > STALE_DAYS ? last : today;
  return new Intl.DateTimeFormat("he-IL", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(day));
}

export function formatPrice(n: number): string {
  return n >= 1_000_000
    ? `${(n / 1_000_000).toFixed(2).replace(/\.?0+$/, "")} מיליון ₪`
    : `${n.toLocaleString("he-IL")} ₪`;
}
