// City pages content (2026-11-30). Written once by hand (no model calls at
// runtime). Facts checked against public sources at writing time: CBS
// socio-economic index (cluster 8/10), Israel Railways (Kfar Saba-Nordau on
// the Sharon line, in the median of Route 531), municipality and press for
// employment areas. Keep claims general where sources disagree (population,
// matriculation rates), never invent a number.
//
// The neighborhood list itself is NOT here: it comes live from the "רחובות"
// admin tab (street_neighborhoods), the same list the WhatsApp parser uses, so
// the city page, the neighborhood pages and the market stats share one set of
// names.

export interface CitySection { key: "socioeconomic" | "employment" | "transport" | "education" | "leisure"; title: string; body: string }
export interface CityFaq { q: string; a: string }
export interface CityContent {
  slug: string;
  name: string;
  tagline: string;
  heroImage?: string; // chosen by Amir; falls back to the first neighborhood photo
  intro: string;
  sections: CitySection[];
  realEstate: string;
  faq: CityFaq[];
}

export const CITIES: CityContent[] = [
  {
    slug: "kfar-saba",
    name: "כפר סבא",
    heroImage: "https://sgrphwunigmsdtbmilgd.supabase.co/storage/v1/object/public/property-images/neighborhoods/1796139068684-commons-28.jpg", // מרכז העיר צפון (Amir, 2026-12-01)
    tagline: "עיר ירוקה ומבוססת בלב השרון, עם רכבת, כביש 4 ואזורי תעסוקה מובילים",
    intro:
      "כפר סבא היא אחת הערים המבוקשות בשרון: כ-100 אלף תושבים, אוכלוסייה מבוססת, מרכז עירוני חי ושכונות ירוקות ושקטות. היא שוכנת בין רעננה להוד השרון, במרחק נסיעה קצר מתל אביב ומאזורי ההייטק של הרצליה ורעננה, ומשלבת איכות חיים של עיר בינונית עם תשתיות של עיר גדולה.",
    sections: [
      {
        key: "socioeconomic",
        title: "חתך סוציו-אקונומי",
        body:
          "כפר סבא מדורגת באשכול 8 מתוך 10 במדד החברתי-כלכלי של הלשכה המרכזית לסטטיסטיקה, לצד ערים כמו הרצליה ורמת גן. האוכלוסייה ברובה משפחות ממעמד ביניים-גבוה, עם שיעור גבוה של בעלי השכלה אקדמית ומקצועות חופשיים. השכונות הוותיקות במרכז העיר מתחדשות בהדרגה, והשכונות החדשות בצפון ובמזרח מושכות משפחות צעירות.",
      },
      {
        key: "employment",
        title: "תעסוקה",
        body:
          "בדרום-מזרח העיר פועל אזור התעשייה עתיר הידע, ובו חברות הייטק, מחשוב, רפואה וביוטכנולוגיה. המרכז הרפואי מאיר, מבתי החולים הגדולים בשרון, הוא מהמעסיקים הגדולים בעיר. אזור התעשייה הוותיק מתוכנן להפוך לרובע מעורב של תעסוקה, מסחר ומגורים, ובצמוד לעיר צומח אזור התעסוקה של צומת רעננה–כפר סבא. פארקי ההייטק של רעננה והרצליה פיתוח נמצאים במרחק נסיעה קצר.",
      },
      {
        key: "transport",
        title: "תחבורה",
        body:
          "תחנת הרכבת כפר סבא–נורדאו, על קו השרון, יושבת בגבול העיר עם הוד השרון ומחברת לתל אביב ולמרכז. מחלף כפר סבא על כביש 4 וכביש 531, שמתחבר לכביש 2 ולכביש 6, נותנים גישה מהירה לכל כיווני הארץ. בעיר רשת אוטובוסים עירונית ובין-עירונית, עם קווים ישירים לתל אביב, לפתח תקווה ולערי השרון.",
      },
      {
        key: "education",
        title: "חינוך",
        body:
          "מערכת החינוך העירונית רחבה ומגוונת: גנים ובתי ספר יסודיים בכל שכונה, וכמה תיכונים מקיפים, בהם כצנלסון, הדרים וגלילי, שקולטים גם תלמידים מהיישובים הסמוכים. בסמוך לעיר פועלת המכללה האקדמית בית ברל.",
      },
      {
        key: "leisure",
        title: "מסחר ופנאי",
        body:
          "רחוב ויצמן הוא הרחוב הראשי והתוסס של העיר. קניון ערים וקניון G משרתים את כל האזור, ובשכונות פזורים מרכזים מסחריים קטנים. פארק כפר סבא, מהפארקים העירוניים הגדולים בשרון, לצד גינות ושבילי אופניים, הוא חלק ממה שמגדיר את העיר כירוקה ונוחה למשפחות.",
      },
    ],
    realEstate:
      "שוק הנדל\"ן בכפר סבא מגוון: דירות ותיקות במרכז העיר, שחלקן בתהליכי התחדשות עירונית (תמ\"א 38 ופינוי-בינוי), לצד בנייה חדשה בשכונות כמו הירוקה, ובתים פרטיים ודו-משפחתיים בשכונות הוותיקות. הביקוש היציב נשען על השילוב של אוכלוסייה מבוססת, תעסוקה איכותית ונגישות תחבורתית.",
    faq: [
      {
        q: "באיזה אשכול סוציו-אקונומי נמצאת כפר סבא?",
        a: "כפר סבא מדורגת באשכול 8 מתוך 10 במדד החברתי-כלכלי של הלשכה המרכזית לסטטיסטיקה, מהגבוהים בין הערים הגדולות בישראל.",
      },
      {
        q: "איך מגיעים מכפר סבא לתל אביב?",
        a: "ברכבת מתחנת כפר סבא–נורדאו על קו השרון, באוטובוסים ישירים, או ברכב דרך כביש 4 או כביש 531 וכביש 2.",
      },
      {
        q: "אילו שכונות יש בכפר סבא?",
        a: "בכפר סבא כ-30 שכונות, בהן מרכז העיר, הירוקה, גבעת אשכול, הזמר העברי, למפרט, תקומה הראשונים, הפרחים, מעוז וקרית ספיר. הרשימה המלאה עם קישור לכל שכונה נמצאת בדף זה.",
      },
    ],
  },
];

export function getCity(slug: string): CityContent | undefined {
  return CITIES.find((c) => c.slug === slug);
}
