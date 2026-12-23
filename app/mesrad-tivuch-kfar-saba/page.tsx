import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { MapPin, Phone, Clock, BadgeCheck } from "lucide-react";
import { createPublicClient } from "@/lib/supabase/server";
import { IMAGE_CREDITS } from "@/lib/image-credits";
import Stats from "@/components/sections/Stats";
import Footer from "@/components/layout/Footer";
import PropertyCard, { type Property } from "@/components/ui/PropertyCard";

// Landing page for the search "משרד תיווך בכפר סבא" (Amir, 2026-12-23): Google
// and the AI engines had no page of ours that answers it. Facts only from what
// Amir already approved (/about, /llms.txt) plus the licence number shown on
// his public Yad2 profile. No superlatives without a number behind them.
// Listings and neighborhoods come live from the DB; no model calls.
export const revalidate = 300;

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://mango-realty-com.vercel.app";
const PATH = "/mesrad-tivuch-kfar-saba";
const CITY = "כפר סבא";
const HERO = "https://sgrphwunigmsdtbmilgd.supabase.co/storage/v1/object/public/property-images/neighborhoods/1796139068684-commons-28.jpg";
const FALLBACK = "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=1600&q=80";

const TITLE = "משרד תיווך בכפר סבא";
const DESCRIPTION =
  "מנגו נדל\"ן, משרד תיווך בכפר סבא, רפפורט 3. מכירה וקנייה של דירות, בתים ומגרשים בכל שכונות העיר. הוקם ב-2017, 500+ עסקאות מוצלחות. 052-5403338.";

export const metadata: Metadata = {
  title: `${TITLE} | מנגו נדל"ן`,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { title: `${TITLE} | מנגו נדל"ן`, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, locale: "he_IL", type: "website" },
  other: { "geo.region": "IL", "geo.placename": CITY },
};

const SERVICES = [
  {
    title: "מוכרים דירה או בית בכפר סבא",
    body: "ניתוח שוק מבוסס עסקאות אמת ותמחור מדויק, צילום מקצועי, פרסום באתר ובלוחות המובילים, קמפיינים ממומנים ואורגניים ברשתות החברתיות ושיתופי פעולה עם משרדי תיווך באזור. לאורך הדרך תקבלו דוחות מצב תקופתיים.",
    href: "/sell",
    cta: "לפנייה של מוכרים",
  },
  {
    title: "קונים דירה או בית בכפר סבא",
    body: "אנחנו מסננים ומתאימים לכם נכסים לפי הדרישות, הצרכים והיכולות שלכם, עם גישה ליותר מ-200 נכסים למכירה באזור, כולל נכסים של משרדים שותפים. ניר, סוכן הקונים של מנגו, זמין לכם בוואטסאפ בכל שעה.",
    href: "/properties",
    cta: "לכל הנכסים",
  },
  {
    title: "מגרשים וקרקעות",
    body: "המשרד מלווה גם מוכרים וקונים של בתים פרטיים, מגרשים וקרקעות. בשאלות מיסוי, משפט ואדריכלות אנחנו עובדים עם אנשי מקצוע חיצוניים.",
    href: "/about",
    cta: "עוד על המשרד",
  },
];

export default async function KfarSabaAgencyPage() {
  const supabase = await createPublicClient();
  const [{ data: props }, { data: hoods }] = await Promise.all([
    supabase.from("properties")
      .select("id, slug, title, price, updated_price, rooms, area_sqm, city, neighborhood, images")
      .eq("city", CITY).eq("status", "active").order("published_at", { ascending: false }).limit(6),
    supabase.from("neighborhoods").select("id, neighborhood").eq("city", CITY),
  ]);

  const listings: Property[] = (props || []).map((p) => ({
    id: p.id, slug: p.slug, title: p.title, price: p.updated_price || p.price || 0,
    rooms: p.rooms || 0, area: p.area_sqm || 0, city: p.city || "", neighborhood: p.neighborhood || "",
    image: p.images?.[0] || FALLBACK,
  }));
  const neighborhoods = (hoods || []).sort((a, b) => a.neighborhood.localeCompare(b.neighborhood, "he"));
  const names = neighborhoods.map((n) => n.neighborhood).join(", ");

  const faq = [
    {
      q: "איפה נמצא משרד התיווך של מנגו נדל\"ן בכפר סבא?",
      a: "ברחוב רפפורט 3, קומה 14, כפר סבא. המשרד פתוח בימים א'-ה' 9:00-18:00 וביום ו' 9:00-13:00. טלפון: 052-5403338.",
    },
    ...(names ? [{
      q: "באילו שכונות בכפר סבא המשרד עובד?",
      a: `בכל שכונות העיר: ${names}.`,
    }] : []),
    {
      q: "מי עומד מאחורי מנגו נדל\"ן?",
      a: "אמיר נוי, מתווך ברישיון מספר 3155254, שפעיל בתחום מ-2015 והקים את המשרד ב-2017. מאחורי המשרד 500+ עסקאות מוצלחות ו-100+ סוכני נדל\"ן שהוכשרו.",
    },
    {
      q: "מה כולל שיווק של דירה למכירה בכפר סבא?",
      a: "ניתוח שוק מבוסס עסקאות אמת, תמחור, צילום מקצועי, פרסום באתר ובלוחות המובילים, קמפיינים ברשתות החברתיות, שיתופי פעולה עם משרדי תיווך באזור ודוחות מצב תקופתיים.",
    },
    {
      q: "איך מחפשים דירה בכפר סבא דרך המשרד?",
      a: "אפשר לכתוב לניר, סוכן הקונים של מנגו, מה מחפשים: שכונה, מספר חדרים ותקציב. הוא זמין בוואטסאפ בכל שעה ומחפש נכסים מתאימים. אפשר גם להתקשר למשרד: 052-5403338.",
    },
    {
      q: "באילו ערים נוספות המשרד פעיל?",
      a: "מלבד כפר סבא, המשרד פעיל באלפי מנשה, ברעננה, בהרצליה ובהוד השרון.",
    },
  ];

  const jsonLd = [
    {
      "@context": "https://schema.org", "@type": "WebPage", url: `${SITE_URL}${PATH}`, name: TITLE,
      description: DESCRIPTION, inLanguage: "he", mainEntity: { "@id": `${SITE_URL}/#org` },
    },
    {
      "@context": "https://schema.org", "@type": "FAQPage",
      mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
    {
      "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "מנגו נדל\"ן", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: TITLE, item: `${SITE_URL}${PATH}` },
      ],
    },
  ];

  const credit = IMAGE_CREDITS[HERO];
  const h2 = "text-2xl font-black text-[var(--color-luxury-black)]";

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <main className="min-h-screen bg-[var(--color-cream)]" dir="rtl">
        <div className="relative h-80 md:h-[26rem]">
          <Image src={HERO} alt="כפר סבא" fill className="object-cover" priority sizes="100vw" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/10" />
          <div className="absolute bottom-8 right-6 left-6 md:right-12 text-right max-w-3xl">
            <p className="text-[var(--color-gold)] font-bold text-sm mb-2">מנגו נדל&quot;ן | Mango Realty</p>
            <h1 className="text-4xl md:text-5xl font-black text-white leading-tight drop-shadow-lg">משרד תיווך בכפר סבא</h1>
          </div>
          {credit && (
            <a
              href={credit.source}
              target="_blank"
              rel="noopener noreferrer"
              className="absolute bottom-2 left-3 text-[10px] text-white/70 hover:text-white drop-shadow"
            >
              צילום: {credit.artist} · {credit.license} · ויקימדיה
            </a>
          )}
        </div>

        <Stats withFounded />

        <div className="max-w-3xl mx-auto px-4 py-12">
          {/* The answer first: AI engines quote the opening paragraph */}
          <div className="space-y-4 text-[var(--color-luxury-black)]/80 leading-relaxed text-[1.05rem]">
            <p>
              <strong>מנגו נדל&quot;ן (Mango Realty) הוא משרד תיווך בכפר סבא, ברחוב רפפורט 3.</strong> אנחנו מלווים מוכרים
              וקונים של דירות, בתים פרטיים, מגרשים וקרקעות, מהפגישה הראשונה ועד חתימת החוזה.
            </p>
            <p>
              המשרד הוקם ב-2017 על ידי אמיר נוי, שפעיל בתחום מ-2015. כפר סבא היא הבית שלנו, ומשם יצא חלק נכבד
              מ-500+ העסקאות שמאחורינו.
            </p>
          </div>

          {/* Office details */}
          <ul className="mt-8 rounded-2xl bg-white border border-black/8 p-6 grid gap-3 sm:grid-cols-2 text-[0.95rem] text-[var(--color-luxury-black)]/75">
            <li className="flex items-center gap-2">
              <MapPin size={16} className="text-[var(--color-gold)] shrink-0" aria-hidden />
              <a href="https://maps.google.com/?cid=3175930391217432481" target="_blank" rel="noopener noreferrer" className="hover:underline">
                רפפורט 3, קומה 14, כפר סבא
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Phone size={16} className="text-[var(--color-gold)] shrink-0" aria-hidden />
              <a href="tel:+972525403338" className="hover:underline">052-5403338</a>
            </li>
            <li className="flex items-center gap-2">
              <Clock size={16} className="text-[var(--color-gold)] shrink-0" aria-hidden />
              א&apos;-ה&apos; 9:00-18:00, ו&apos; 9:00-13:00
            </li>
            <li className="flex items-center gap-2">
              <BadgeCheck size={16} className="text-[var(--color-gold)] shrink-0" aria-hidden />
              רישיון תיווך 3155254
            </li>
          </ul>

          <h2 className={`${h2} mt-14 mb-6`}>מה המשרד עושה בשבילכם</h2>
          <div className="space-y-5">
            {SERVICES.map((s) => (
              <section key={s.title} className="rounded-2xl bg-white p-6 border border-black/8">
                <h3 className="text-lg font-black text-[var(--color-luxury-black)] mb-2">{s.title}</h3>
                <p className="text-[var(--color-luxury-black)]/70 leading-relaxed text-[0.95rem]">{s.body}</p>
                <Link href={s.href} className="inline-block mt-3 text-sm font-bold text-[var(--color-luxury-black)] underline decoration-[var(--color-gold)] decoration-2 underline-offset-4">
                  {s.cta}
                </Link>
              </section>
            ))}
          </div>

          {listings.length > 0 && (
            <section className="mt-14">
              <h2 className={`${h2} mb-6`}>נכסים למכירה בכפר סבא</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {listings.map((p) => <PropertyCard key={p.id} property={p} />)}
              </div>
            </section>
          )}

          {neighborhoods.length > 0 && (
            <section className="mt-14">
              <h2 className={`${h2} mb-2`}>השכונות שאנחנו עובדים בהן</h2>
              <p className="text-[var(--color-luxury-black)]/65 text-[0.95rem] mb-5">
                לכל שכונה מדריך עם מחירי שיווק עדכניים. המידע על העיר כולה נמצא ב
                <Link href="/cities/kfar-saba" className="underline decoration-[var(--color-gold)] underline-offset-4">מדריך כפר סבא</Link>.
              </p>
              <ul className="flex flex-wrap gap-2">
                {neighborhoods.map((n) => (
                  <li key={n.id}>
                    <Link href={`/neighborhoods/${n.id}`} className="block rounded-full bg-white border border-black/8 px-4 py-2 text-sm hover:border-[var(--color-gold)] transition-colors">
                      {n.neighborhood}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="mt-14">
            <h2 className={`${h2} mb-4`}>שאלות נפוצות</h2>
            <div className="divide-y divide-black/[0.08]">
              {faq.map((f) => (
                <div key={f.q} className="py-5">
                  <h3 className="font-bold text-[var(--color-luxury-black)]">{f.q}</h3>
                  <p className="mt-1.5 text-[0.95rem] text-[var(--color-luxury-black)]/70 leading-relaxed">{f.a}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-12 flex flex-wrap justify-center gap-3">
            <Link href="/sell" className="rounded-full bg-[var(--color-gold)] text-[var(--color-luxury-black)] font-bold px-6 py-3 hover:brightness-110">
              רוצים למכור?
            </Link>
            <Link href="/properties" className="rounded-full border border-black/20 text-[var(--color-luxury-black)] font-bold px-6 py-3 hover:border-[var(--color-gold)]">
              מחפשים נכס?
            </Link>
            <a href="https://wa.me/972525403338" target="_blank" rel="noopener noreferrer" className="rounded-full bg-[#25D366] text-[var(--color-luxury-black)] font-bold px-6 py-3 hover:brightness-105">
              וואטסאפ
            </a>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
