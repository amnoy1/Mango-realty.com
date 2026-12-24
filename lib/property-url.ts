// Amir 2026-12-23: a property's public address is in Hebrew (/properties/נלקין-12-כפר-סבא), and links that are
// sent to people are short (/p/1001), because WhatsApp shows a Hebrew address as a long line of %D7 codes.
// `slug` is the old Latin address. It stays as the internal key (leads, Nir, photo folders) and still redirects.

/** Text -> Hebrew address. */
export function hebrewSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/["'׳״`]/g, "")
    .replace(/[^א-תa-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Street, number and city only (Amir 2026-12-24), never the marketing title. No street (land): the title. */
export function addressSlug(p: { street?: string | null; city?: string | null; title?: string | null }): string {
  return hebrewSlug(p.street?.trim() ? `${p.street} ${p.city || ""}` : p.title || "");
}

type Addressed = { slug: string; url_slug?: string | null };

/** The address as readable text. For links and tags use propertyPath. */
export const publicSlug = (p: Addressed) => p.url_slug || p.slug;
export const propertyPath = (p: Addressed) => `/properties/${encodeURIComponent(publicSlug(p))}`;

/** Next hands non-Latin route params over still encoded; a broken % sequence must not crash the page. */
export function decodeParam(s: string): string {
  try { return decodeURIComponent(s); } catch { return s; }
}

/** The first free value: base, base-2, base-3... */
export async function freeValue(base: string, taken: (v: string) => Promise<boolean>): Promise<string> {
  for (let i = 1; i < 50; i++) {
    const v = i === 1 ? base : `${base}-${i}`;
    if (!(await taken(v))) return v;
  }
  return `${base}-${Date.now()}`;
}
