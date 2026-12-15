"use client";

// Amir 2026-12-15: share a property with a client.
// Phone: the phone's own share sheet (WhatsApp, SMS, mail...). Desktop / no share sheet: a small menu -
// WhatsApp, Facebook, copy link.
// SEO: the shared link is the page's canonical URL plus utm tags (source per channel), so GA4 shows which
// shares bring visitors. The page's <link rel="canonical"> stays the clean URL, so Google indexes one page.
import { useEffect, useRef, useState } from "react";
import { Share2, Link2, Check } from "lucide-react";
import { track } from "@/lib/analytics";

type Props = {
  path: string;      // e.g. /properties/<slug>
  title: string;
  text: string;      // one line that goes with the link
  itemId: string;
  variant?: "icon" | "full";
};

function shareUrl(path: string, source: string) {
  const base = typeof window !== "undefined" ? window.location.origin : "https://mango-realty.com";
  const u = new URL(path, base);
  u.searchParams.set("utm_source", source);
  u.searchParams.set("utm_medium", "share");
  u.searchParams.set("utm_campaign", "property_share");
  return u.toString();
}

export default function ShareButton({ path, title, text, itemId, variant = "full" }: Props) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", close); };
  }, [open]);

  const done = (method: string) => track("share", { method, content_type: "property", item_id: itemId });

  async function onClick() {
    // The native sheet only on touch devices: on desktop Chrome/Windows it opens a poor system dialog.
    const touch = typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
    if (touch && typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text, url: shareUrl(path, "native_share") });
        done("native");
      } catch { /* closed by the user */ }
      return;
    }
    setOpen((o) => !o);
  }

  async function copy() {
    const url = shareUrl(path, "copy_link");
    try { await navigator.clipboard.writeText(url); }
    catch { window.prompt("העתיקו את הקישור:", url); }
    setCopied(true);
    done("copy_link");
    setTimeout(() => { setCopied(false); setOpen(false); }, 1400);
  }

  const wa = `https://wa.me/?text=${encodeURIComponent(`${text}\n${shareUrl(path, "whatsapp")}`)}`;
  const fb = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl(path, "facebook"))}`;
  const item = "flex items-center gap-2.5 w-full px-4 py-2.5 text-sm font-bold text-[var(--color-luxury-black)] hover:bg-black/5 transition text-right";

  return (
    <div ref={box} className={`relative ${variant === "full" ? "w-full" : ""}`}>
      {variant === "icon" ? (
        <button type="button" onClick={onClick} aria-label="שיתוף הנכס" aria-haspopup="menu" aria-expanded={open}
          className="w-9 h-9 rounded-full bg-white/85 backdrop-blur-sm flex items-center justify-center hover:bg-white transition">
          <Share2 size={15} className="text-[var(--color-luxury-black)]" />
        </button>
      ) : (
        <button type="button" onClick={onClick} aria-haspopup="menu" aria-expanded={open}
          className="flex items-center justify-center gap-1.5 w-full py-2.5 rounded-xl font-bold text-sm border border-black/12 hover:border-[var(--color-gold)] hover:text-[var(--color-gold)] transition text-[var(--color-luxury-black)]">
          <Share2 size={14} /> שתפו את הנכס
        </button>
      )}

      {open && (
        <div role="menu" dir="rtl"
          // The sidebar card clips overflow, so there the menu opens in place under the button.
          className={`mt-2 bg-white rounded-xl border border-black/10 py-1.5 ${variant === "icon" ? "absolute z-30 left-0 min-w-[190px] shadow-[0_8px_30px_rgba(0,0,0,0.12)]" : ""}`}>
          <a role="menuitem" href={wa} target="_blank" rel="noopener noreferrer nofollow" onClick={() => { done("whatsapp"); setOpen(false); }} className={item}>
            <span className="w-2 h-2 rounded-full bg-[#25D366]" /> וואטסאפ
          </a>
          <a role="menuitem" href={fb} target="_blank" rel="noopener noreferrer nofollow" onClick={() => { done("facebook"); setOpen(false); }} className={item}>
            <span className="w-2 h-2 rounded-full bg-[#1877F2]" /> פייסבוק
          </a>
          <button role="menuitem" type="button" onClick={copy} className={item}>
            {copied ? <Check size={14} className="text-green-600" /> : <Link2 size={14} />} {copied ? "הקישור הועתק" : "העתקת קישור"}
          </button>
        </div>
      )}
    </div>
  );
}
