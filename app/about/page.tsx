import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { BarChart3, Handshake, Megaphone, KeyRound, MapPin } from "lucide-react";
import { IMAGE_CREDITS } from "@/lib/image-credits";
import Stats from "@/components/sections/Stats";

// "אודות" (Amir, 2026-12-02). Every sentence below is Amir's approved wording;
// the numbers are his real figures (500+ deals is backed by his own deal log).
// No superlatives without a number behind them.
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://mango-realty-com.vercel.app";
const HERO = "https://sgrphwunigmsdtbmilgd.supabase.co/storage/v1/object/public/property-images/neighborhoods/1796139068684-commons-28.jpg";

const DESCRIPTION =
  "מנגו נדל\"ן, משרד לתיווך, ייעוץ ושיווק נדל\"ן בכפר סבא, אלפי מנשה, רעננה, הרצליה והוד השרון. הוקם ב-2017 על ידי אמיר נוי. 500+ עסקאות מוצלחות.";

export const metadata: Metadata = {
  title: "אודות מנגו נדל\"ן",
  alternates: { canonical: "/about" },
  description: DESCRIPTION,
  openGraph: { title: "אודות מנגו נדל\"ן", description: DESCRIPTION, url: `${SITE_URL}/about`, locale: "he_IL", type: "website" },
};

const PILLARS = [
  {
    icon: BarChart3,
    title: "מקצועיות ללא פשרות",
    body: "כל המלצה שלנו נשענת על נתונים ומידע: ניתוח שוק מבוסס עסקאות אמת, תמחור מדויק, והבנה מעמיקה של צרכי הצדדים והיכולת הכלכלית. אנו דוגלים ב-WIN WIN, עם צדדים שבעי רצון.",
  },
  {
    icon: Handshake,
    title: "שירות אישי, צמוד ושקוף",
    body: "זמינות מלאה ודוחות מצב תקופתיים, כדי שתדעו תמיד איפה אנחנו בתהליך המכירה.",
  },
  {
    icon: Megaphone,
    title: "למוכרים: שיווק שמביא קונים",
    body: "צילום מקצועי, ניתוח שוק וחשיפה מקסימלית: שיווק ופרסום באתר ובלוחות המובילים, קמפיינים ממומנים ואורגניים ברשתות החברתיות ושיתופי פעולה עם משרדי תיווך באזור.",
  },
  {
    icon: KeyRound,
    title: "לקונים: גישה ליותר מ-200 נכסים באזור",
    body: "אנחנו מסננים ומתאימים לכם נכסים לפי הדרישות, הצרכים והיכולות שלכם. ובנוסף, ניר, סוכן הקונים של מנגו, זמין לכם בוואטסאפ בכל שעה ומחפש בשבילכם נכסים מתאימים.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  url: `${SITE_URL}/about`,
  name: "אודות מנגו נדל\"ן",
  description: DESCRIPTION,
  inLanguage: "he",
  mainEntity: { "@id": `${SITE_URL}/#org` },
};

export default function AboutPage() {
  const credit = IMAGE_CREDITS[HERO];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <main className="min-h-screen bg-[var(--color-cream)]" dir="rtl">
        {/* Hero */}
        <div className="relative h-80 md:h-[26rem]">
          <Image src={HERO} alt="כפר סבא" fill className="object-cover" priority sizes="100vw" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/10" />
          <div className="absolute bottom-8 right-6 left-6 md:right-12 text-right max-w-3xl">
            <p className="text-[var(--color-gold)] font-bold text-sm mb-2">אודות מנגו נדל&quot;ן</p>
            <h1 className="text-3xl md:text-5xl font-black text-white leading-tight drop-shadow-lg">
              מקצועיות בלי פשרות.
              <br />
              שירות עד החתימה.
            </h1>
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
          {/* Intro */}
          <div className="space-y-4 text-[var(--color-luxury-black)]/80 leading-relaxed text-[1.05rem]">
            <p>
              מנגו נדל&quot;ן הוא משרד לתיווך, ייעוץ ושיווק נדל&quot;ן בכפר סבא, אלפי מנשה, רעננה, הרצליה והוד השרון. אנחנו
              מלווים מוכרים וקונים של דירות, בתים פרטיים, מגרשים וקרקעות, מהפגישה הראשונה ועד חתימת החוזה.
            </p>
            <p>
              המשרד הוקם ב-2017 על ידי אמיר נוי, שפעיל בתחום מ-2015. כפר סבא היא הבית שלנו, ומשם יצא חלק נכבד
              מ-500+ העסקאות שמאחורינו.
            </p>
          </div>

          {/* Why Mango */}
          <h2 className="text-2xl font-black text-[var(--color-luxury-black)] mt-14 mb-6">למה מנגו</h2>
          <div className="grid gap-5 md:grid-cols-2">
            {PILLARS.map(({ icon: Icon, title, body }) => (
              <section key={title} className="rounded-2xl bg-white p-6 border border-[var(--color-luxury-black)]/10">
                <Icon size={22} className="text-[var(--color-gold)] mb-3" aria-hidden />
                <h3 className="text-lg font-black text-[var(--color-luxury-black)] mb-2">{title}</h3>
                <p className="text-[var(--color-luxury-black)]/70 leading-relaxed text-[0.95rem]">{body}</p>
              </section>
            ))}
          </div>

          {/* Professional network */}
          <section className="mt-14 rounded-2xl bg-[var(--color-luxury-black)] text-white p-7 md:p-9">
            <h2 className="text-xl font-black mb-3">הנבחרת שמאחורינו</h2>
            <p className="text-white/80 leading-relaxed">
              אנו עובדים עם אנשי מקצוע מהשורה הראשונה: כל ההיבטים המשפטיים והיבטי המיסוי, ובמידת הצורך גם
              ההיבטים האדריכליים וההנדסיים, מטופלים ע"י צוות מקצועי מהשורה הראשונה.
            </p>
          </section>

          {/* Office + CTA */}
          <section className="mt-14 text-center">
            <p className="flex items-center justify-center gap-2 text-[var(--color-luxury-black)]/70">
              <MapPin size={16} className="text-[var(--color-gold)]" aria-hidden />
              <Link href="/mesrad-tivuch-kfar-saba" className="underline decoration-[var(--color-gold)] underline-offset-4">משרד התיווך שלנו בכפר סבא</Link>: רפפורט 3, קומה 14
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/sell"
                className="rounded-full bg-[var(--color-gold)] text-[var(--color-luxury-black)] font-bold px-6 py-3 hover:brightness-110"
              >
                רוצים למכור?
              </Link>
              <Link
                href="/properties"
                className="rounded-full border border-[var(--color-luxury-black)]/20 text-[var(--color-luxury-black)] font-bold px-6 py-3 hover:border-[var(--color-gold)]"
              >
                מחפשים נכס?
              </Link>
              <a
                href="https://wa.me/972525403338"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-[#25D366] text-white font-bold px-6 py-3 hover:brightness-105"
              >
                וואטסאפ
              </a>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
