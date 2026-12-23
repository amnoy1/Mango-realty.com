import { createPublicClient } from "@/lib/supabase/server";
import { CITIES } from "@/lib/cities";

// /llms.txt (llmstxt.org): a short Markdown map of the site for AI engines
// (ChatGPT, Perplexity, Claude, Gemini). Facts are Amir's approved ones only
// (the /about page and the Google Business description). The neighborhood list
// is read from the DB so new guides appear by themselves; rebuilt once a day,
// one cheap DB read, no model calls.
export const revalidate = 86400;

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://mango-realty-com.vercel.app";

export async function GET() {
  const supabase = await createPublicClient();
  const { data } = await supabase.from("neighborhoods").select("id, city, neighborhood").order("city");
  const rows = (data || []) as { id: string; city: string; neighborhood: string }[];
  const byName = (a: { neighborhood: string }, b: { neighborhood: string }) => a.neighborhood.localeCompare(b.neighborhood, "he");

  const cityBlocks = CITIES.map((c) => {
    const hoods = rows.filter((r) => r.city === c.name).sort(byName);
    return [
      `- [מדריך ${c.name}](${SITE_URL}/cities/${c.slug}): ${c.tagline}. כולל מחירי שיווק עדכניים לפי מספר חדרים.`,
      ...hoods.map((h) => `  - [${h.neighborhood}, ${c.name}](${SITE_URL}/neighborhoods/${h.id})`),
    ].join("\n");
  }).join("\n");

  const guideNames = new Set(CITIES.map((c) => c.name));
  const others = rows.filter((r) => !guideNames.has(r.city))
    .map((h) => `- [${h.neighborhood}, ${h.city}](${SITE_URL}/neighborhoods/${h.id})`).join("\n");

  const body = `# מנגו נדל"ן (Mango Realty)

> מנגו נדל"ן הוא משרד תיווך בכפר סבא: משרד לתיווך, ייעוץ ושיווק נדל"ן בכפר סבא, אלפי מנשה, רעננה, הרצליה והוד השרון. המשרד מלווה מוכרים וקונים של דירות, בתים פרטיים, מגרשים וקרקעות, מהפגישה הראשונה ועד חתימת החוזה. הוקם ב-2017 על ידי אמיר נוי, שפעיל בתחום מ-2015.

## עובדות
- שם: מנגו נדל"ן (Mango Realty)
- הוקם: 2017, על ידי אמיר נוי
- אזורי פעילות: כפר סבא, אלפי מנשה, רעננה, הרצליה, הוד השרון
- מאחורי המשרד: 500+ עסקאות מוצלחות ו-100+ סוכני נדל"ן שהוכשרו
- גישה ליותר מ-200 נכסים למכירה באזור, כולל נכסים של משרדים שותפים
- כתובת: רפפורט 3, קומה 14, כפר סבא
- טלפון: 052-5403338
- שעות: א'-ה' 9:00-18:00, ו' 9:00-13:00

## שירותים
- למוכרים: ניתוח שוק מבוסס עסקאות אמת, תמחור, צילום מקצועי, שיווק ופרסום באתר ובלוחות המובילים, קמפיינים מבוססי ביצועים ברשתות החברתיות, שיתופי פעולה עם משרדי תיווך באזור ודוחות מצב תקופתיים.
- לקונים: סוכני קונים שמסננים ומתאימים נכסים לפי הדרישות, הצרכים והיכולות של הקונה. ניר, סוכן הקונים של מנגו, זמין בוואטסאפ.
- בשאלות מיסוי, משפט ואדריכלות המשרד עובד עם אנשי מקצוע חיצוניים.

## עמודים מרכזיים
- [משרד תיווך בכפר סבא](${SITE_URL}/mesrad-tivuch-kfar-saba): כמה עולה דירה בכפר סבא עכשיו, לפי מספר חדרים ולפי שכונה (מתעדכן באופן שוטף), איך בוחרים משרד תיווך, השירותים, הצוות ושאלות נפוצות
- [אודות](${SITE_URL}/about): מי אנחנו ואיך אנחנו עובדים
- [נכסים למכירה](${SITE_URL}/properties): כל הנכסים שהמשרד משווק כעת
- [מוכרים נכס?](${SITE_URL}/sell): פנייה למוכרים
- [הצוות](${SITE_URL}/team): סוכני המשרד
- [מדריכי ערים ושכונות](${SITE_URL}/neighborhoods)

## מדריכי ערים ושכונות
${cityBlocks}
${others ? `\n## שכונות נוספות\n${others}\n` : ""}
## הערה על מחירים
המחירים במדריכים הם מחירי שיווק (מחיר מבוקש) של נכסים המוצעים כעת למכירה, ולא מחירי עסקאות.
`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
