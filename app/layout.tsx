import type { Metadata } from "next";
import "./globals.css";
import ConditionalNavbar from "@/components/layout/ConditionalNavbar";
import { Analytics } from "@vercel/analytics/react";
import GoogleAnalytics from "@/components/analytics/GoogleAnalytics";
import CookieBanner from "@/components/analytics/CookieBanner";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://mango-realty-com.vercel.app";

export const metadata: Metadata = {
  title: {
    default: "משרד תיווך בכפר סבא והשרון | מנגו נדל\"ן Mango Realty",
    template: "%s | Mango Realty",
  },
  description: "מנגו נדל\"ן, משרד תיווך בכפר סבא, אלפי מנשה, רעננה, הרצליה והוד השרון. דירות, בתים, נדל\"ן מסחרי וקרקעות. 500+ עסקאות מוצלחות. סוכן קונים אישי לכל קונה.",
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: "/" },
  openGraph: {
    siteName: "Mango Realty",
    locale: "he_IL",
    type: "website",
  },
  robots: { index: true, follow: true },
  other: {
    "geo.region": "IL",
  },
};

const orgJsonLd = {
  "@context": "https://schema.org",
  "@type": "RealEstateAgent",
  "@id": `${SITE_URL}/#org`,
  "name": "Mango Realty",
  "alternateName": "מנגו נדל\"ן",
  "url": SITE_URL,
  "logo": `${SITE_URL}/logo.png`,
  "description": "משרד תיווך בכפר סבא, ברחוב רפפורט 3, הפעיל גם באלפי מנשה, רעננה, הרצליה והוד השרון. דירות, בתים, נדל\"ן מסחרי וקרקעות.",
  "telephone": "+972-52-540-3338",
  "foundingDate": "2017",
  "founder": { "@type": "Person", "name": "אמיר נוי" },
  "areaServed": [
    { "@type": "City", "name": "כפר סבא" },
    { "@type": "City", "name": "אלפי מנשה" },
    { "@type": "City", "name": "רעננה" },
    { "@type": "City", "name": "הרצליה" },
    { "@type": "City", "name": "הוד השרון" },
  ],
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "רפפורט 3, קומה 14",
    "addressLocality": "כפר סבא",
    "addressCountry": "IL",
  },
  // Matches the Google Business Profile (checked 2026-11-27) so Google ties the
  // site to the map listing. Keep in sync if the hours change there.
  "geo": { "@type": "GeoCoordinates", "latitude": 32.1927156, "longitude": 34.8915782 },
  "hasMap": "https://maps.google.com/?cid=3175930391217432481",
  "openingHoursSpecification": [
    {
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"],
      "opens": "09:00",
      "closes": "18:00",
    },
    {
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": "Friday",
      "opens": "09:00",
      "closes": "13:00",
    },
  ],
  "sameAs": [
    "https://www.instagram.com/amirnoy",
    "https://www.facebook.com/mangorealty1",
    "https://maps.google.com/?cid=3175930391217432481",
    "https://www.madlan.co.il/agentsOffice/re_office_gTBy1IxVeKR",
    "https://www.yad2.co.il/realestate/agency/6017515/forsale",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="he" dir="rtl">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <ConditionalNavbar />
        {children}
        <Analytics />
        <GoogleAnalytics />
        <CookieBanner />
      </body>
    </html>
  );
}
