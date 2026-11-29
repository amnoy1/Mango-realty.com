"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { GA_ID, readConsent, saveConsent } from "@/lib/analytics";

// Asks once; the answer is kept in this browser. Shown only while GA is set up.
export default function CookieBanner() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => { setOpen(readConsent() === null); }, []);

  if (!GA_ID || !open || pathname.startsWith("/admin")) return null;

  function answer(v: "granted" | "denied") {
    saveConsent(v);
    setOpen(false);
  }

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="הודעה על שימוש בעוגיות"
      dir="rtl"
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-xl rounded-2xl bg-[var(--color-luxury-black)] text-[var(--color-cream)] shadow-2xl p-4 md:p-5"
    >
      <p className="text-sm leading-relaxed">
        אנחנו משתמשים בעוגיות של Google Analytics כדי להבין איך משתמשים באתר ולשפר אותו. אפשר לאשר או לדחות, והאתר
        יעבוד כרגיל בשני המקרים.{" "}
        <Link href="/privacy" className="underline text-[var(--color-gold)]">מדיניות פרטיות</Link>
      </p>
      <div className="mt-3 flex gap-2">
        <button
          onClick={() => answer("granted")}
          className="rounded-xl bg-[var(--color-gold)] px-5 py-2 text-sm font-bold text-[var(--color-luxury-black)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-gold)]"
        >
          אישור
        </button>
        <button
          onClick={() => answer("denied")}
          className="rounded-xl border border-[var(--color-cream)]/30 px-5 py-2 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-cream)]"
        >
          דחייה
        </button>
      </div>
    </div>
  );
}
