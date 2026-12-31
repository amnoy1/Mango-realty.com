# Mango Realty — Project Context

## הפרויקט
אתר נדל"ן high-end עבור אמיר (מתווך, Mango Realty). מתחרה על Compass/KEYZ.
Hebrew-first, RTL, Next.js 15 App Router, Tailwind v4, Supabase, Vercel.

## קישורים
- **GitHub**: https://github.com/amnoy1/Mango-realty.com
- **Live**: https://mango-realty.com
- **Supabase**: https://sgrphwunigmsdtbmilgd.supabase.co (Frankfurt)
- **Working dir**: `c:\מנגו AI\mango-realty.com`

## Stack
| שכבה | טכנולוגיה |
|------|-----------|
| Framework | Next.js 15 App Router + TypeScript |
| Styling | Tailwind v4 + Framer Motion |
| Database | Supabase (PostgreSQL + pgvector) |
| Auth | Supabase Google OAuth |
| Storage | Supabase Storage (`property-images` bucket) |
| AI | Claude claude-sonnet-4-6 via Anthropic SDK |
| Hosting | Vercel (Fluid Compute, auto-deploy from main) |

## Brand Colors
```
--color-mango:        #F5A623
--color-gold:         #D4A853
--color-luxury-black: #1C1C1E
--color-cream:        #FFF8F0  ← רקע האתר
--color-charcoal:     #2D2D2D
```
Fonts: Heebo (headings) / Assistant (body) / Playfair Display (serif accents)

## מה בנוי (סטטוס 2026-12-24)

### Public Site
- **Navbar** — גלובלי ב-`app/layout.tsx` דרך `ConditionalNavbar` (מוסתר על /admin)
  - "נכסים" → תמיד `/properties` (לא anchor בעמוד הבית)
  - "הצוות" → `/team`
  - **"מוכרים נכס?"** — כפתור שחור ממולא (primary CTA) → `/sell`
  - "צור קשר" → outline בלבד (secondary)
  - לוגו: 56×56px
- **Homepage**: Hero, Stats, FeaturedProperties, AIAgentSection, Neighborhoods, HowItWorks, Footer
  - **Hero tabs** — "קונים" (gold, active) + "מוכרים נכס?" (glass) מחוברים לשדה החיפוש כטאבים
- `/properties` — רשימת כל הנכסים (סגנון cream כמו /neighborhoods, ללא strip שחור)
- `/p/[code]` — לינק קצר לשיתוף (`short_code`), מפנה לדף הנכס; `?s=whatsapp` הופך ל-utm
- `/properties/[slug]` — דף נכס מלא. הכתובת היא `url_slug` בעברית; כתובות ישנות (`slug` הלטיני, `old_url_slugs`) מפנות אליה (308, `middleware.ts` + `lib/property-url.ts`):
  - Gallery slider + thumbnails
  - Google Maps embed (iframe, ללא key) + **Street View modal** ✅ עובד
    - ⚠️ Embed API `streetview` מקבל **רק lat/lng** — לא כתובת טקסט!
    - `lib/geocode.ts` — `geocodeIsraeliAddress(street, city)` → `{lat,lng}|null`
      - **Primary**: Google Geocoding API (`region=il&language=he`) — כיסוי עברית מלא כולל רחובות נדירים
      - **Fallback**: Nominatim (OSM) — בחינם, ללא key
      - ⚠️ Google Cloud Console: חובה להפעיל **Maps Embed API** + **Geocoding API**
    - `page.tsx` מגאוקד ב-first visit אם אין lat/lng; שומר ל-DB ב-`after()`
    - Admin POST/PATCH מגאוקד synchronously לפני שמירה ל-DB
    - `PropertyPageClient`: embed רק אם יש lat/lng; אחרת → tab חדש עם `layer=c`
    - `radius=500` ב-embed URL (מרחב חיפוש רחב יותר לפנורמה)
  - Stats bar (חדרים, אמבטיות, מ"ר, קומה)
  - יתרונות הנכס — chips עם אייקונים
  - **כרטיס סוכן מטפל** — תמונה, שם, טלפון, כפתור WhatsApp ירוק → `wa.me/972...`
  - סקשין שכונה — accordion AI (תחבורה, חתך סוציו-אקונומי, מסחר, חינוך) + cache 6 חודשים
  - Related properties
- `/team` — עמוד צוות: גריד כל הסוכנים
- `/team/[slug]` — עמוד סוכן: ביו + נכסים בטיפול + כפתורי WhatsApp/טלפון/מייל + SEO/GEO + city per agent
- `/neighborhoods` — רשימת שכונות (server component, מ-Supabase)
- `/neighborhoods/[id]` — דף שכונה: hero image + NeighborhoodSection AI + "שכונות נוספות"
- `/sell` — **עמוד מוכרים** ✅:
  - Hero עם תמונה + CTA scroll לטופס
  - טופס פנייה: שם, טלפון, עיר, סוג נכס, הערות → `POST /api/seller-leads`
  - 4 שלבי תהליך מכירה (dark cards)
  - `app/sell/page.tsx` (server, metadata) + `app/sell/SellPageClient.tsx` (client)

- `/cities/kfar-saba` — עמוד עיר (`lib/cities.ts`), בתפריט תחת "מדריכים" (`/neighborhoods`)
- `/mesrad-tivuch-kfar-saba` — עמוד "משרד תיווך בכפר סבא": מחירים עכשיו לפי חדרים ולפי שכונה
- `/about`, `/accessibility`, `/privacy` (GA4 נטען רק אחרי אישור עוגיות)

### Admin Panel (`/admin`) — ✅ מוכן לשימוש
- **כתובת אחת**: `/admin/login` → `/admin` — דשבורד מאוחד
- Google OAuth — הרשאות לפי תפקיד (`lib/admin-auth.ts`):
  - **Full Admin** `amir@mango-realty.com` — גישה מלאה לכל כולל ניהול סוכנים
  - **Agent** `dorsur76@gmail.com` — נכסים + שכונות + AI; טאב "צוות" מוסתר + API חסום
  - `isAdmin()` — כניסה כללית לאדמין | `isFullAdmin()` — ניהול סוכנים בלבד
- כפתור **יציאה** ב-header
- **Tabs בדשבורד**:
  - **נכסים** — טבלה עם עריכה / צפייה / מחיקה + "נכס חדש"
  - **צוות** — טבלה עם עריכה / צפייה / מחיקה + "סוכן חדש" (Full Admin בלבד)
  - **שכונות** — טבלה עם עריכה (5 שדות: description/transport/socioeconomic/commerce/schools) + מחיקה (hard delete)
  - **לידים** — טבלת לידים מוכרים: שם, טלפון (קישור), עיר, סוג נכס, הערות, תאריך + מחיקה
  - **וואטסאפ** ✅ (2026-07-23) — טבלת נכסים מוואטסאפ מ-`whatsapp_properties` table:
    - כל 16 העמודות; שורות עם `previous_price` מסומנות בענבר (שינוי מחיר)
    - כפתור רענון + כפתור הורדת Excel
    - גרירת עמודות (JS drag via colgroup — CSS resize:horizontal לא אמין ב-RTL)
    - מיון ע"י לחיצה על כותרת עמודה (↑/↓ בצבע מנגו); resize + sort לא מתנגשים (stopPropagation)
    - **מילוי שדה `neighborhood`**: מבוצע ע"י ריפו חיצוני נפרד `amnoy1/whatsapp-property-parser` (לא חלק מקוד האתר הזה, לא רץ כאן) — **לא** ע"י אתר מנגו נדל"ן. ה-lookup שם (`src/neighborhood-lookup.js`) מתבצע מול טבלת `street_neighborhoods` בסופהבייס (אותה טבלה ששימשת גם את PropertyForm באדמין), עם נרמול שם רחוב (ה"א הידיעה, גרשיים/גרש, רחובות פינתיים).
- `/admin/properties/new` + `[id]/edit` — טופס נכס מלא
- `/admin/agents/new` + `[id]/edit` — טופס סוכן
- `components/admin/PropertyForm.tsx`:
  - **15 סוגי נכס**, פרטים טכניים, מאפיינים, תיאור
  - **שדה "סוכן מטפל"** — dropdown מטבלת הסוכנים
  - SEO auto-fill, שדה "כתובת העמוד באתר" (`url_slug`) נוצר מרחוב + מספר + עיר (`addressSlug`; בלי רחוב: מהכותרת) וניתן לעריכה
- `components/admin/ImageUploader.tsx` — drag & drop עד 20 תמונות
- `components/admin/AgentForm.tsx` — שם/משפחה/טלפון/מייל/תמונה/אודות + **photo_position slider** (0-100 → `top` / `50% X%`)
- **Featured properties** — כפתור ★ באדמין → `features.hero=true` → מוצג בעמוד הבית (עד 3)
- **AI Description Enhancer** — כפתור "✨ שיפור AI" בטופס נכס → panel inline:
  - בוחר קהל: משקיעים / משפחות צעירות / זוגות מבוגרים / כלל הקהל
  - קורא ל-`POST /api/admin/enhance-description` (maxDuration=60)
  - Claude מחזיר description מחודש (150–250 מילים, SEO/GEO) + meta_description
  - אשר → מעדכן שני השדות בטופס; בטל → סוגר ללא שינוי

### שכונות AI — ✅ עובד
- ניתוח אוטומטי ב-4 קטגוריות: תחבורה, חתך סוציו-אקונומי, מסחר+בידור, חינוך + סיכום
- data.gov.il (תחנות אוטובוס בקרבת הנכס) + Claude Sonnet web_search
- Cache 6 חודשים ב-Supabase `neighborhoods` table
- **Auto-trigger**: כשמעלים נכס פעיל באדמין → ניתוח רץ ברקע (next/server `after()`)
- מדור "שכונות מבוקשות" בדף הבית — נכסים אמיתיים מ-Supabase + modal עם ניתוח
- **Bug fix**: `lib/neighborhood.ts` — `.limit(1).order()` במקום `.maybeSingle()` למניעת כישלון שקט כשיש שורות כפולות
- **Bug fix 2**: DB write חייב להיות `await` — fire-and-forget IIFE גרמה לכך שהנתונים לא נשמרו ב-Vercel (lambda נסגרת לפני שה-write מסתיים). השכונה נוצרה מחדש בכל ביקור ולא הופיעה ב-/neighborhoods.

### DB — שינויים ידניים שבוצעו
- `DROP CONSTRAINT properties_property_type_check`
- טבלת `neighborhoods` + עמודות: transport, socioeconomic, commerce, schools
- טבלת `agents` — `license_number TEXT` + `city TEXT` (ALTER TABLE בוצע)
- עמודה `agent_id` ב-`properties` (FK → agents.id)
- ⚠️ **עדיין צריך להריץ**: `ALTER TABLE agents ADD COLUMN IF NOT EXISTS photo_position TEXT DEFAULT 'top'`
- ✅ טבלת `seller_leads` — יצירה + RLS (INSERT לanon בלבד):
  ```sql
  CREATE TABLE seller_leads (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL, phone TEXT NOT NULL,
    city TEXT, property_type TEXT, notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
  );
  ALTER TABLE seller_leads ENABLE ROW LEVEL SECURITY;
  CREATE POLICY "public_insert" ON seller_leads FOR INSERT TO anon WITH CHECK (true);
  ```
- ✅ טבלת `street_neighborhoods` — mapping רחוב→שכונה ידני, **משותפת** לשתי מערכות נפרדות:
  - אתר מנגו (`app/api/admin/street-neighborhoods/route.ts` + `PropertyForm.tsx`) — auto-fill שדה שכונה בטופס נכס באדמין (טבלת `properties`)
  - ריפו חיצוני נפרד `amnoy1/whatsapp-property-parser` — מקור ה-lookup למילוי שכונה בטבלת `whatsapp_properties`
- ✅ טבלת `whatsapp_properties` — 16 עמודות, מיוצרת ע"י ריפו חיצוני נפרד `amnoy1/whatsapp-property-parser` (לא חלק מקוד האתר הזה, רץ על מחשב נפרד דרך Task Scheduler)

### SEO / GEO — ✅ מלא
- `generateMetadata` לכל נכס: og:image, twitter card, canonical URL
- GEO meta tags: `geo.region=IL`, `geo.placename`, `geo.position`, `ICBM`
- JSON-LD `RealEstateListing` לנכסים, `RealEstateAgent` לסוכנים, `Place` לשכונות
- **Organization JSON-LD** ב-`app/layout.tsx` — brand entity לגוגל (כל עמוד)
- `geo.region=IL` גלובלי ב-`app/layout.tsx` — כל האתר מסומן כישראלי
- `app/robots.ts` — הוראות לסורקים + sitemap reference
- **Favicon**: `app/icon.png` + `app/apple-icon.png` + `public/logo.png` (לוגו מנגו)
- Sitemap: `app/sitemap.ts` — כולל נכסים, סוכנים, שכונות, `/team`, `/neighborhoods`

### API Routes
- `POST /api/admin/properties` — יצירת נכס + auto-geocoding + auto-trigger neighborhood
- `PATCH/DELETE /api/admin/properties/[id]` — עדכון/מחיקה + auto-geocoding + auto-trigger neighborhood
- `POST /api/admin/upload-images` — העלאה ל-Supabase Storage
- `GET/POST /api/admin/agents` — רשימה / יצירת סוכן
- `PATCH/DELETE /api/admin/agents/[id]` — עדכון/מחיקה סוכן
- `PATCH/DELETE /api/admin/neighborhoods/[id]` — עדכון/מחיקת שכונה (hard delete)
- `DELETE /api/admin/seller-leads/[id]` — מחיקת ליד (isAdmin בלבד)
- `POST /api/admin/logout` — יציאה מהמערכת
- `GET /api/neighborhood` — ניתוח שכונה (maxDuration=120)
- `POST /api/admin/enhance-description` — שיפור תיאור נכס ע"י Claude (maxDuration=60)
- `POST /api/seller-leads` — ליד מוכר (public): שמירה ל-DB + מייל Gmail + WhatsApp Twilio

## DB Schema (עיקרי)
```sql
properties: id, slug (מפתח פנימי נעול: לידים, שיחות, מוכרים, מתווכים ותיקיות תמונות. לא מוצג ולא משתנה),
            url_slug (הכתובת הציבורית), short_code (/p/<code>, נעול), old_url_slugs (טריגר),
            title, price, price_type, property_type, status,
            rooms, bathrooms, area_sqm, floor, total_floors,
            city, neighborhood, street, lat, lng,
            features (JSONB), images (text[]),
            agent_id (FK → agents.id),
            meta_title, meta_description, embedding (vector(1536)),
            published_at (נקבע בפעם הראשונה שהנכס פעיל, גם אם נשמר קודם כטיוטה), created_at, updated_at
            -- הדשבורד: נכס חדש = 14 יום מ-published_at; updated_price פותח שם שידור עדכון מחיר

agents: id, slug, first_name, last_name, phone, email, photo_url, bio,
        license_number, city, created_at, updated_at

neighborhoods: id, city, neighborhood, description, transport, socioeconomic,
               commerce, schools, image_url, analysis_updated_at, updated_at

seller_leads: id, name, phone, city, property_type, notes, created_at

street_neighborhoods: id, city, street, neighborhood
  -- משותפת: PropertyForm (אתר) + amnoy1/whatsapp-property-parser (ריפו חיצוני נפרד)

whatsapp_properties: 16 עמודות כולל neighborhood, previous_price
  -- מיוצרת ע"י amnoy1/whatsapp-property-parser בלבד (ריפו חיצוני נפרד), לא ע"י האתר
```
RLS: public read על `status = 'active'` (properties) ו-agents, service_role לכל השאר.

## ✅ פעולות ידניות שבוצעו
1. ✅ Google OAuth ב-Supabase + redirect URIs
2. ✅ `handle_new_user` trigger עם EXCEPTION handler
3. ✅ `neighborhoods` table + עמודות נוספות (ALTER TABLE)
4. ✅ `agents` table — `license_number TEXT` + `city TEXT` (ALTER TABLE בוצע ידנית)
5. ✅ `seller_leads` table + RLS policy (INSERT לanon)
6. ✅ `GMAIL_APP_PASSWORD` — Vercel env var (Google Workspace App Password)
   - ⚠️ nodemailer: חובה להשתמש ב-`host: "smtp.gmail.com", port: 465, secure: true` (לא `service: "gmail"` — לא אמין ב-Vercel serverless)

## ✅ Google OAuth — עובד!
- Login: `app/admin/login/page.tsx` — `flowType: "implicit"` + `redirectTo: /auth/handle`
- Handle: `app/auth/handle/page.tsx` — `getSession()`, redirect ל-`/admin`

## ⏭️ הצעד הבא — סוכן הקונים (Buyers Agent)
קונה מתאר בשפה טבעית → Claude מחפש נכסים (pgvector), שואל שאלות, מציג תוצאות.
- Chat widget באתר + WhatsApp bot (Twilio)
- `embedding` column ב-properties קיים — צריך: embeddings לכל נכס, endpoint לחיפוש, UI

## Domain Migration
```
NEXT_PUBLIC_SITE_URL = https://mango-realty.com
```
→ Redeploy. הכל מתעדכן אוטומטית.

## גיבויים (2026-12-07)

מקור אמת מלא: `the-system/B-brain/03-projects/backups/spec.md`. אין ערכי סודות בריפו הזה.

- **הדאטאבייס מגובה כל לילה** (חי מ-07.12):
  - כולל את כל הטבלאות של האתר, ניר והדשבורד בפרויקט Supabase mango-realty.
  - העותקים נשמרים בריפו הפרטי `amnoy1/mango-db-backup`, בסביבות 03:00.
- **סיסמת הדאטאבייס:**
  - האתר לא משתמש בה. הוא מתחבר עם `NEXT_PUBLIC_SUPABASE_ANON_KEY` ועם `SUPABASE_SERVICE_ROLE_KEY`.
  - הסיסמה נמצאת רק בסוד `SUPABASE_DB_URL` של ריפו הגיבוי. אחרי איפוס צריך לעדכן אותה שם.
- **התמונות** (Supabase Storage) מועתקות כל יום ראשון ל-Google Drive של אמיר דרך GitHub Action בענן (חי מ-20.12). ההעתקה מהמחשב הוסרה ב-21.12.
- **מכסת Supabase בתוכנית החינמית (12.12):**
  - התעבורה של התמונות עברה את 5GB: 6.3GB בחודש 16.11–16.12. יש תקופת חסד עד 09.01.2027, ואחריה Supabase יכולה לחסום.
  - הסיבה: הסורק של Meta הוריד את תמונות המקור (2–8MB) דרך תמונת תצוגת הקישור (og:image).
  - תוקן ב-12.12:
    - og:image בדפי נכס, שכונה וצוות עובר דרך `imageLoader` (רוחב 1200).
    - התשריט בדף הנכס נטען מוקטן.
  - **כלל לכל תמונה חדשה באתר:** אף פעם לא קישור ישיר לקובץ המקור ב-Storage. תמיד דרך `lib/image-loader.ts`, או `next/image` שמשתמש בו.
  - תזכורת לבדיקה ב-20.12. פירוט בסעיף 2d בספק.
- **עדיין לא מגובה:**
  - עותק של 10 משתני הסביבה של הפרויקט ב-Vercel, ביניהם `GMAIL_APP_PASSWORD`, מפתח Google Maps ו-`ANTHROPIC_API_KEY`. העותק צריך להישמר במנהל הסיסמאות של אמיר.

## כללים של אמיר לטקסט ולמחירים באתר
- **כתובת נכס:** רחוב + מספר + עיר בלבד, לא הכותרת השיווקית. `slug` הלטיני נעול ולא משתנה לעולם.
- **מחירים:** הנוסחאות והסינון ב-`lib/market-stats.ts` (הכללים בראש הקובץ). בנוסף:
  - 4 ו-5 חדרים תמיד בנפרד, אף פעם לא ממוצע משותף.
  - מתחת לכל ממוצע מופיע מספר הדירות. פחות מ-5: "אין מספיק נתונים".
  - ליד כל מחיר "עכשיו" והתאריך של היום. אם הנתונים לא התעדכנו יותר מ-3 ימים, מוצג תאריך העדכון האחרון.
- **ניסוח קמפיינים:** תמיד "קמפיינים מבוססי ביצועים".
- פנייה לגולש ברבים. מספרים אמיתיים בלבד, בלי סופרלטיבים שאין להם גיבוי.
- `/about` והאקורדיון בדף הנכס: לא נוגעים בלי בקשה.

## SEO / GEO (מצב ב-24.12.2026)
- **נקודת מוצא מ-23.12:** 73 עמודים באינדקס, 17 קליקים מאז 26.11. בחיפוש "משרד תיווך בכפר סבא": מקום 3 במפה, לא בעמודים 1-2 של התוצאות הרגילות. גוגל AI המליץ על 6 משרדים אחרים.
- **בדיקה חוזרת:** בסביבות 06.01.2027, עם אותן שאלות.
- **אצל אמיר:** ביקורות בגוגל (היו 4, אוסף עכשיו), עדכון עסקאות במדלן (נעצרו ב-11/2021), T.co.il ודפי זהב.
- **הוצע ולא הוחלט:** כתובות קריאות לשכונות (היום UUID) עם הפניות, עמוד מחירים נפרד, "מחירי דירות" בכותרות השכונות, טבלת מחירים חודשית.
