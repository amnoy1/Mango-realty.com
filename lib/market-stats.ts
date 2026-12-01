// Market statistics from the live WhatsApp listings table (whatsapp_properties):
// properties offered for sale right now by Mango and partner offices.
//
// Rules (Amir, 2026-11-30):
// - Aggregates only. No single listing, address, broker name or phone ever
//   leaves this file - those columns are never even selected.
// - Asking prices, not deal prices. The page must say so.
// - No min/max (in a small neighborhood the top price points at one specific
//   penthouse) and no price drops / previous_price (never reveal seller-side
//   pressure). Median only.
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

export interface RoomStat { label: string; count: number; median: number | null }
export interface MarketStats {
  count: number;              // fresh residential listings with a price
  median: number | null;      // median asking price (null if count < MIN_SAMPLE)
  medianPerSqm: number | null;
  byRooms: RoomStat[];        // only buckets that reach MIN_SAMPLE
}

interface Row { city: string | null; neighborhood: string | null; property_type: string | null; price: number | null; rooms: number | null; area_sqm: number | null }

function median(xs: number[]): number | null {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2);
}

// Whole rooms only (Amir, 2026-12-01): a 3.5 counts with the 3s, and so on.
// Under 3 rooms is left out of the table (still in the overall median).
const BUCKETS: { label: string; test: (r: number) => boolean }[] = [
  { label: "3 חדרים",       test: (r) => r >= 3 && r < 4 },
  { label: "4 חדרים",       test: (r) => r >= 4 && r < 5 },
  { label: "5 חדרים",       test: (r) => r >= 5 && r < 6 },
  { label: "6 חדרים ומעלה", test: (r) => r >= 6 },
];

function compute(rows: Row[]): MarketStats {
  const prices = rows.map((r) => r.price!);
  const perSqm = rows.filter((r) => r.area_sqm && r.area_sqm >= 30).map((r) => r.price! / r.area_sqm!);
  const byRooms: RoomStat[] = [];
  for (const b of BUCKETS) {
    const inB = rows.filter((r) => r.rooms != null && b.test(r.rooms) && !HOUSES.has(r.property_type!)).map((r) => r.price!);
    if (inB.length >= MIN_SAMPLE) byRooms.push({ label: b.label, count: inB.length, median: median(inB) });
  }
  return {
    count: rows.length,
    median: rows.length >= MIN_SAMPLE ? median(prices) : null,
    medianPerSqm: perSqm.length >= MIN_SAMPLE ? Math.round(median(perSqm)! / 100) * 100 : null,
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
      .select("city, neighborhood, property_type, price, rooms, area_sqm")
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

/** City-wide stats plus a per-neighborhood listing count. */
export async function getCityStats(city: string): Promise<{ city: MarketStats; counts: Record<string, number> }> {
  const rows = await freshRows(city);
  const counts: Record<string, number> = {};
  for (const r of rows) if (r.neighborhood) counts[r.neighborhood] = (counts[r.neighborhood] || 0) + 1;
  return { city: compute(rows), counts };
}

export async function getNeighborhoodStats(city: string, neighborhood: string): Promise<MarketStats> {
  const rows = await freshRows(city);
  return compute(rows.filter((r) => r.neighborhood === neighborhood));
}

export function formatPrice(n: number): string {
  return n >= 1_000_000
    ? `${(n / 1_000_000).toFixed(2).replace(/\.?0+$/, "")} מיליון ₪`
    : `${n.toLocaleString("he-IL")} ₪`;
}
