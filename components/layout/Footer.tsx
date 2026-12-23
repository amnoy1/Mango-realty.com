import { Phone, Mail, MapPin } from "lucide-react";
import Image from "next/image";
import { createPublicClient } from "@/lib/supabase/server";

const NAV = [
  { label: "נכסים למכירה", href: "/properties" },
  { label: "מדריכים", href: "/neighborhoods" },
  { label: "הצוות", href: "/team" },
  { label: "אודות", href: "/about" },
  { label: "משרד תיווך בכפר סבא", href: "/mesrad-tivuch-kfar-saba" },
];

export default async function Footer() {
  const supabase = await createPublicClient();
  const { data } = await supabase
    .from("properties")
    .select("city")
    .eq("status", "active")
    .order("city");

  const cities = [...new Set((data || []).map((p) => p.city).filter(Boolean))];

  return (
    <footer className="bg-[var(--color-surface)] border-t border-black/8">
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          {/* Brand */}
          <div className="md:col-span-2">
            <Image src="/logo.png" alt="Mango Real Estate" width={56} height={56} className="rounded-xl mb-3" />
            <p className="text-[var(--color-luxury-black)]/40 text-sm leading-relaxed max-w-xs mb-6 mt-3">
              מנגו נדל&quot;ן, משרד תיווך בכפר סבא, אלפי מנשה, רעננה, הרצליה והוד השרון. עם סוכן קונים אישי, מצאו את הנכס המושלם שלכם.
            </p>
            <div className="space-y-2.5 text-sm text-[var(--color-luxury-black)]/40">
              <div className="flex items-center gap-2.5">
                <Phone size={13} className="text-[var(--color-gold)]" />
                <a href="tel:0525403338" className="hover:text-[var(--color-gold)] transition-colors">
                  052-5403338
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail size={13} className="text-[var(--color-gold)]" />
                <a href="mailto:amir@mango-realty.com" className="hover:text-[var(--color-gold)] transition-colors">
                  amir@mango-realty.com
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <MapPin size={13} className="text-[var(--color-gold)]" />
                רפפורט 3 כפר סבא, קומה 14
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-black text-[var(--color-luxury-black)] text-sm mb-4">ניווט מהיר</h4>
            <ul className="space-y-2.5 text-sm text-[var(--color-luxury-black)]/40">
              {NAV.map((l) => (
                <li key={l.label}>
                  <a href={l.href} className="hover:text-[var(--color-gold)] transition-colors">{l.label}</a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-black text-[var(--color-luxury-black)] text-sm mb-4">ערים</h4>
            <ul className="space-y-2.5 text-sm text-[var(--color-luxury-black)]/40">
              {cities.map((city) => (
                <li key={city}>
                  <a href="/properties" className="hover:text-[var(--color-gold)] transition-colors">{city}</a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-black/8 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-[var(--color-luxury-black)]/25">
          <span>© {new Date().getFullYear()} Mango Realty. כל הזכויות שמורות.</span>
          <div className="flex gap-6">
            <a href="/privacy" className="hover:text-[var(--color-luxury-black)]/50 transition-colors">מדיניות פרטיות</a>
            <a href="/accessibility" className="hover:text-[var(--color-luxury-black)]/50 transition-colors">הצהרת נגישות</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
