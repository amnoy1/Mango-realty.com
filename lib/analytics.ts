// Google Analytics 4 (2026-11-29).
// Loaded ONLY after the visitor accepts cookies in the banner (basic consent
// mode): until then no Google script runs and nothing is sent. Decline is
// remembered and respected. See components/analytics/*.
//
// The measurement ID is public (it ships in every page anyway), so it lives
// here rather than in an env var. Empty = analytics off.
export const GA_ID = "G-3CKFY3MJZE";

export const CONSENT_KEY = "mango_cookie_consent_v1"; // "granted" | "denied"
export const CONSENT_EVENT = "mango:consent";

type GtagFn = (...args: unknown[]) => void;

// Sends a GA4 event if GA is loaded (consent given); otherwise a no-op.
export function track(event: string, params: Record<string, string | number | undefined> = {}) {
  if (typeof window === "undefined") return;
  const gtag = (window as unknown as { gtag?: GtagFn }).gtag;
  if (gtag) gtag("event", event, params);
}

export function readConsent(): "granted" | "denied" | null {
  try {
    const v = localStorage.getItem(CONSENT_KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

export function saveConsent(v: "granted" | "denied") {
  try { localStorage.setItem(CONSENT_KEY, v); } catch { /* private mode: ask again next visit */ }
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: v }));
}
