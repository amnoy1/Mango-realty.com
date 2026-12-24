import { publicSlug } from "@/lib/property-url";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { MapPin, Phone, Clock, BadgeCheck } from "lucide-react";
import { getCityStats, formatPrice as rawPrice, MIN_SAMPLE, type RoomStat } from "@/lib/market-stats";
import { createPublicClient } from "@/lib/supabase/server";
import Footer from "@/components/layout/Footer";
import PropertyCard, { type Property } from "@/components/ui/PropertyCard";

// Landing page for the search "משרד תיווך בכפר סבא" (Amir, 2026-12-23): Google
// and the AI engines had no page of ours that answers it. Facts only from what
// Amir already approved (/about, /llms.txt) plus the licence number shown on
// his public Yad2 profile. No superlatives without a number behind them.
// Listings, neighborhoods and market figures come live from the DB; no model calls.
// v2 (2026-12-23): must NOT look like /about (Amir confused the two), so it has its
// own photo and opening, and leads with what no other office page shows: live
// asking prices by neighborhood (rules in lib/market-stats.ts).
export const revalidate = 300;

// Keep "3.03 מיליון ₪" on one line.
const formatPrice = (n: number) => rawPrice(n).replace(/ /g, "\u00a0");
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://mango-realty-com.vercel.app";
const PATH = "/mesrad-tivuch-kfar-saba";
const CITY = "כפר סבא";
// The Green neighborhood, our own photo.
const HERO = "https://sgrphwunigmsdtbmilgd.supabase.co/storage/v1/object/public/property-images/neighborhoods/1782739588162-x1rh7yf2tmr.jpg";
const FALLBACK = "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=1600&q=80";

const TITLE = "משרד תיווך בכפר סבא";
const DESCRIPTION =
  "מנגו נדל\"ן, משרד תיווך בכפר סבא ברחוב רפפורט 3. כמה עולה דירה בעיר עכשיו, לפי חדרים ושכונה, נכסים למכירה, ואיך בוחרים משרד תיווך בעיר. 052-5403338.";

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
    body: "ניתוח שוק מבוסס עסקאות אמת ותמחור מדויק, צילום מקצועי, פרסום באתר ובלוחות המובילים, קמפיינים מבוססי ביצועים ברשתות החברתיות ושיתופי פעולה עם משרדי תיווך באזור. לאורך הדרך תקבלו דוחות מצב תקופתיים.",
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

// Objective checklist first, our own answer second: this is the text AI engines
// look for when asked which office to choose. No "written agreement"
// item: it raises the commission too early (Amir, 2026-12-23).
const CHECKLIST = [
  {
    title: "רישיון תיווך בתוקף",
    ask: "עיסוק בתיווך מחייב רישיון, ואפשר לבדוק אותו ברשם המתווכים במשרד המשפטים.",
    us: "המשרד בניהול אמיר נוי, רישיון 3155254.",
  },
  {
    title: "היכרות עם השכונה שלכם",
    ask: "בקשו לשמוע מה מוצע עכשיו בשכונה ובאילו מחירים, ולא רק בעיר כולה.",
    us: "הנתונים שלנו לפי שכונה מוצגים בעמוד הזה, פתוחים לכולם.",
  },
  {
    title: "מחיר עם הסבר",
    ask: "הערכה גבוהה לא שווה הרבה בלי נימוק. בקשו לראות על מה היא מבוססת.",
    us: "התמחור נשען על ניתוח שוק מבוסס עסקאות אמת.",
  },
  {
    title: "תוכנית שיווק ברורה",
    ask: "שאלו איפה הנכס יפורסם, מי מצלם אותו ואיך תקבלו עדכונים.",
    us: "צילום מקצועי, פרסום באתר ובלוחות המובילים, קמפיינים מבוססי ביצועים ברשתות החברתיות, שיתופי פעולה עם משרדי תיווך באזור ודוחות מצב תקופתיים.",
  },
];

function PriceTable({ first, rows }: { first: string; rows: { key: string; name: React.ReactNode; count: number; average: number }[] }) {
  return (
    <table className="w-full text-sm bg-white rounded-2xl overflow-hidden border border-black/8">
      <thead>
        <tr className="text-[var(--color-luxury-black)]/65 text-xs">
          <th scope="col" className="text-right font-semibold px-4 py-3">{first}</th>
          <th scope="col" className="text-right font-semibold px-2 py-3">דירות בשוק</th>
          <th scope="col" className="text-right font-semibold px-4 py-3">מחיר ממוצע עכשיו</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-black/[0.06] border-t border-black/[0.06]">
        {rows.map((r) => (
          <tr key={r.key}>
            <th scope="row" className="text-right font-semibold px-4 py-3">{r.name}</th>
            <td className="px-2 py-3 text-[var(--color-luxury-black)]/70">{r.count}</td>
            <td className="px-4 py-3 font-bold">{formatPrice(r.average)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function RoomPrice({ stat }: { stat?: RoomStat }) {
  if (!stat) return <span className="text-xs text-[var(--color-luxury-black)]/60">אין מספיק נתונים</span>;
  return (
    <>
      <span className="block font-bold">{formatPrice(stat.average!)}</span>
      <span className="block text-xs text-[var(--color-luxury-black)]/65">{stat.count} דירות</span>
    </>
  );
}

export default async function KfarSabaAgencyPage() {
  const supabase = await createPublicClient();
  const [{ data: props }, { data: hoods }, { data: agents }, stats] = await Promise.all([
    supabase.from("properties")
      .select("id, slug, url_slug, title, price, updated_price, rooms, area_sqm, city, neighborhood, images")
      .eq("city", CITY).eq("status", "active").order("published_at", { ascending: false }).limit(6),
    supabase.from("neighborhoods").select("id, neighborhood").eq("city", CITY),
    supabase.from("agents").select("slug, first_name, last_name, photo_url, photo_position, city").order("first_name"),
    getCityStats(CITY),
  ]);

  const listings: Property[] = (props || []).map((p) => ({
    id: p.id, slug: publicSlug(p), title: p.title, price: p.updated_price || p.price || 0,
    rooms: p.rooms || 0, area: p.area_sqm || 0, city: p.city || "", neighborhood: p.neighborhood || "",
    image: p.images?.[0] || FALLBACK,
  }));
  const neighborhoods = (hoods || []).sort((a, b) => a.neighborhood.localeCompare(b.neighborhood, "he"));
  const names = neighborhoods.map((n) => n.neighborhood).join(", ");

  // 4 and 5 rooms are never averaged together: it answers nobody's question
  // (Amir, 2026-12-23). A neighborhood is listed when at least one of the two has
  // enough apartments; the other cell then says there is not enough data.
  const priced = neighborhoods
    .map((n) => {
      const byRooms = stats.hoods[n.neighborhood]?.byRooms || [];
      const r4 = byRooms.find((r) => r.label.startsWith("4"));
      const r5 = byRooms.find((r) => r.label.startsWith("5"));
      return { ...n, r4, r5, total: (r4?.count || 0) + (r5?.count || 0) };
    })
    .filter((n) => n.r4 || n.r5)
    .sort((a, b) => b.total - a.total);
  const four = stats.city.byRooms.find((r) => r.label.startsWith("4"));
  const now = new Date();
  const today = stats.city.asOf; // today, or the last update if the feed stopped

  const faq = [
    {
      q: "איך בוחרים משרד תיווך בכפר סבא?",
      a: "בודקים ארבעה דברים: רישיון תיווך בתוקף, היכרות עם השכונה, מחיר שמנומק בנתונים ותוכנית שיווק ברורה.",
    },
    ...(four ? [{
      q: "כמה עולה דירת 4 חדרים בכפר סבא עכשיו?",
      a: `המחיר המבוקש הממוצע עכשיו, נכון ל-${today}, הוא כ-${formatPrice(four.average!)}, לפי ${four.count} דירות 4 חדרים שמוצעות ברגע זה למכירה בעיר. זהו מחיר מבוקש, לא מחיר עסקה.`,
    }] : []),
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
      a: "ניתוח שוק מבוסס עסקאות אמת, תמחור, צילום מקצועי, פרסום באתר ובלוחות המובילים, קמפיינים מבוססי ביצועים ברשתות החברתיות, שיתופי פעולה עם משרדי תיווך באזור ודוחות מצב תקופתיים.",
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
      description: DESCRIPTION, inLanguage: "he", dateModified: now.toISOString(), mainEntity: { "@id": `${SITE_URL}/#org` },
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

  const h2 = "text-2xl font-black text-[var(--color-luxury-black)]";

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <main className="min-h-screen bg-[var(--color-cream)]" dir="rtl">
        <div className="max-w-6xl mx-auto px-4 pt-24 md:pt-28 grid gap-8 md:grid-cols-2 md:items-center">
          <div>
            <h1 className="text-4xl md:text-5xl font-black text-[var(--color-luxury-black)] leading-tight">משרד תיווך בכפר סבא</h1>
            {/* The answer first: AI engines quote the opening paragraph */}
            <p className="mt-5 text-[1.05rem] leading-relaxed text-[var(--color-luxury-black)]/80">
              <strong>מנגו נדל&quot;ן (Mango Realty) הוא משרד תיווך בכפר סבא, ברחוב רפפורט 3, בניהול אמיר נוי.</strong>{" "}
              המשרד מתמחה במכירה ובקנייה של דירות, בתים ומגרשים בעיר. הוא הוקם ב-2017, ומאחוריו 500+ עסקאות מוצלחות.
            </p>
            {stats.city.average !== null && (
              <p className="mt-3 text-[1.05rem] leading-relaxed text-[var(--color-luxury-black)]/80">
                <strong>עכשיו בשוק:</strong> {stats.city.count} נכסים למגורים מוצעים ברגע זה למכירה בכפר סבא.
                {four && <> המחיר המבוקש הממוצע לדירת 4 חדרים עכשיו הוא כ-{formatPrice(four.average!)}.</>}{" "}
                נכון ל-{today}.
              </p>
            )}
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="https://wa.me/972525403338" target="_blank" rel="noopener noreferrer" className="rounded-full bg-[#25D366] text-[var(--color-luxury-black)] font-bold px-6 py-3 hover:brightness-105">
                וואטסאפ למשרד
              </a>
              <a href="tel:+972525403338" className="rounded-full border border-black/20 text-[var(--color-luxury-black)] font-bold px-6 py-3 hover:border-[var(--color-gold)]">
                052-5403338
              </a>
            </div>
          </div>
          <div className="relative aspect-[3/2] rounded-2xl overflow-hidden">
            <Image src={HERO} alt="השכונה הירוקה בכפר סבא" fill className="object-cover" priority sizes="(max-width: 768px) 100vw, 50vw" />
          </div>
        </div>

        <div className="max-w-3xl mx-auto px-4 py-12">
          {/* Office details */}
          <ul className="rounded-2xl bg-white border border-black/8 p-6 grid gap-3 sm:grid-cols-2 text-[0.95rem] text-[var(--color-luxury-black)]/75">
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

          {/* Live asking prices: the city by rooms, then neighborhoods for 4 and for 5 rooms */}
          {stats.city.byRooms.length > 0 && (
            <section className="mt-14">
              <h2 className={`${h2} mb-2`}>כמה עולה דירה בכפר סבא עכשיו</h2>
              <p className="text-[var(--color-luxury-black)]/65 text-[0.95rem] mb-5">
                מחיר מבוקש ממוצע של דירות שמוצעות ברגע זה למכירה, לפי מספר חדרים. נכון ל-{today}.
              </p>
              <PriceTable
                first="גודל הדירה"
                rows={stats.city.byRooms.map((b) => ({ key: b.label, name: b.label, count: b.count, average: b.average! }))}
              />

              {priced.length > 0 && (
                <>
                  <h2 className={`${h2} mt-12 mb-2`}>מחירי דירות בכפר סבא לפי שכונה, עכשיו</h2>
                  <p className="text-[var(--color-luxury-black)]/65 text-[0.95rem] mb-5">
                    מחיר מבוקש ממוצע לדירת 4 חדרים ולדירת 5 חדרים, רוב הדירות שמוצעות היום בעיר. נכון ל-{today}.
                  </p>
                  <table className="w-full text-sm bg-white rounded-2xl overflow-hidden border border-black/8">
                    <thead>
                      <tr className="text-[var(--color-luxury-black)]/65 text-xs">
                        <th scope="col" className="text-right font-semibold px-4 py-3">שכונה</th>
                        <th scope="col" className="text-right font-semibold px-2 py-3">4 חדרים, עכשיו</th>
                        <th scope="col" className="text-right font-semibold px-4 py-3">5 חדרים, עכשיו</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/[0.06] border-t border-black/[0.06]">
                      {priced.map((n) => (
                        <tr key={n.id}>
                          <th scope="row" className="text-right font-semibold px-4 py-3">
                            <Link href={`/neighborhoods/${n.id}`} className="underline decoration-[var(--color-gold)] underline-offset-4">{n.neighborhood}</Link>
                          </th>
                          <td className="px-2 py-3"><RoomPrice stat={n.r4} /></td>
                          <td className="px-4 py-3"><RoomPrice stat={n.r5} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              )}
              <p className="mt-3 text-xs text-[var(--color-luxury-black)]/65 leading-relaxed">
                הנתונים מתעדכנים באופן שוטף, לפי נכסים שהוצעו למכירה ב-60 הימים האחרונים. אלה מחירים מבוקשים, לא מחירי עסקאות.
                הטבלאות כוללות דירות בלבד, בלי בתים פרטיים, וממוצע מוצג רק כשהוא מבוסס על {MIN_SAMPLE} דירות ומעלה. שכונה שלא מופיעה: אין בה כרגע מספיק דירות 4 או 5 חדרים בשוק.
              </p>
            </section>
          )}

          <section className="mt-14">
            <h2 className={`${h2} mb-6`}>איך בוחרים משרד תיווך בכפר סבא</h2>
            <ol className="space-y-6">
              {CHECKLIST.map((c, i) => (
                <li key={c.title} className="flex gap-4">
                  <span className="text-xl font-black text-[var(--color-gold)] w-5 shrink-0" aria-hidden>{i + 1}</span>
                  <div>
                    <h3 className="font-black text-[var(--color-luxury-black)]">{c.title}</h3>
                    <p className="mt-1 text-[0.95rem] text-[var(--color-luxury-black)]/70 leading-relaxed">{c.ask}</p>
                    <p className="mt-1 text-[0.95rem] text-[var(--color-luxury-black)] leading-relaxed"><strong>אצלנו:</strong> {c.us}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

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

          {(agents || []).length > 0 && (
            <section className="mt-14">
              <h2 className={`${h2} mb-6`}>מי ילווה אתכם</h2>
              <ul className="grid gap-4 sm:grid-cols-2">
                {agents!.map((a) => (
                  <li key={a.slug}>
                    <Link href={`/team/${a.slug}`} className="flex items-center gap-4 rounded-2xl bg-white border border-black/8 p-4 hover:border-[var(--color-gold)] transition-colors">
                      {a.photo_url && (
                        <Image src={a.photo_url} alt={`${a.first_name} ${a.last_name}`} width={64} height={64}
                          className="w-16 h-16 rounded-full object-cover" style={{ objectPosition: a.photo_position || "top" }} />
                      )}
                      <span>
                        <span className="block font-black text-[var(--color-luxury-black)]">{a.first_name} {a.last_name}</span>
                        <span className="block text-sm text-[var(--color-luxury-black)]/65">סוכן נדל&quot;ן{a.city ? `, ${a.city}` : ""}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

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
