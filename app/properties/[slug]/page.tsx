import { createPublicClient, createAdminClient } from "@/lib/supabase/server";
import { notFound, permanentRedirect } from "next/navigation";
import { after } from "next/server";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import PropertyPageClient from "./PropertyPageClient";
import NeighborhoodLoader from "@/components/properties/NeighborhoodLoader";
import type { Property } from "@/components/ui/PropertyCard";
import { geocodeIsraeliAddress } from "@/lib/geocode";
import imageLoader from "@/lib/image-loader";
import { decodeParam, propertyPath, publicSlug } from "@/lib/property-url";

// Legacy boolean features (old schema)
const BOOL_FEATURE_LABELS: Record<string, string> = {
  elevator: "מעלית", renovated: "שיפוץ מלא", aircon: "מיזוג אוויר", saferoom: "ממ\"ד",
  // backward-compat with old boolean parking/balcony/storage/garden
  parking: "חניה", balcony: "מרפסת", storage: "מחסן", garden: "גינה",
};

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1600&q=85";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://mango-realty-com.vercel.app";

// The Hebrew address first; then an address the property had before (the old Latin slug, or a changed Hebrew one),
// which the page redirects to the current one (Amir 2026-12-23: links already sent keep working).
async function findProperty(param: string, columns: string) {
  const supabase = await createPublicClient();
  const slug = decodeParam(param);
  const by = () => supabase.from("properties").select(columns);
  const { data } = await by().eq("url_slug", slug).maybeSingle();
  const row = data
    ?? (await by().eq("slug", slug).maybeSingle()).data
    ?? (await by().contains("old_url_slugs", [slug]).limit(1).maybeSingle()).data;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return row as any;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await findProperty(slug, "slug, url_slug, title, meta_title, meta_description, city, neighborhood, street, images, lat, lng, price, price_type, rooms, area_sqm");

  if (!data) return { title: "נכס" };

  // The root layout template appends " | Mango Realty"; an admin-written
  // meta_title is used as-is (absolute) so the brand is never doubled.
  const title       = data.meta_title || data.title;
  const description = data.meta_description || `נכס ${data.price_type === "rent" ? "להשכרה" : "למכירה"} ב${[data.neighborhood, data.city].filter(Boolean).join(", ")} — ${data.rooms ? `${data.rooms} חדרים, ` : ""}${data.area_sqm ? `${data.area_sqm} מ"ר — ` : ""}Mango Realty`;
  // Amir 2026-12-12: the share preview (WhatsApp/Facebook card) is a resized copy, not the multi-MB original -
  // Meta's crawlers fetched the originals and pushed Supabase's Free-plan egress over quota.
  const ogImage     = imageLoader({ src: (data.images as string[])?.[0] || FALLBACK_IMAGE, width: 1200, quality: 80 });
  const canonical   = `${SITE_URL}${propertyPath(data)}`;

  return {
    title: data.meta_title ? { absolute: data.meta_title } : title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      images: [{ url: ogImage, width: 1200, height: 630, alt: data.title }],
      locale: "he_IL",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
    other: {
      "geo.region":    "IL",
      "geo.placename": [data.neighborhood, data.city].filter(Boolean).join(", "),
      ...(data.lat && data.lng ? {
        "geo.position": `${data.lat};${data.lng}`,
        "ICBM":         `${data.lat}, ${data.lng}`,
      } : {}),
    },
  };
}

export async function generateStaticParams() {
  const supabase = await createAdminClient();
  const { data } = await supabase
    .from("properties")
    .select("slug, url_slug")
    .eq("status", "active");

  return (data || []).map((p) => ({ slug: publicSlug(p) }));
}

export const dynamicParams = true;
// Was force-dynamic, which disabled the static generation this page was already
// built for (see generateStaticParams above) and forced a full Supabase round-trip
// on every single visit. Property listings don't change per-visitor — cache the
// rendered page and revalidate every 5 minutes instead.
export const revalidate = 300;

export default async function PropertyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createPublicClient();

  const property = await findProperty(slug, "*, agents(id, first_name, last_name, phone, photo_url, bio, slug, license_number)");

  if (!property) notFound();
  if (decodeParam(slug) !== publicSlug(property)) permanentRedirect(propertyPath(property));

  // Boolean features → display labels. Only known amenities: other true flags
  // in features are internal (e.g. `hero`, set by the admin's homepage toggle)
  // and showed up as a "hero" chip on every featured property (Amir 2026-11-12).
  // Balcony / storage / garden come only from their sized fields below; the old
  // booleans lingered on edited listings and showed a balcony with no balcony.
  const SIZED_ONLY = new Set(["balcony", "storage", "garden"]);
  const featuresArr: string[] = Object.entries(property.features || {})
    .filter(([k, v]) => v === true && k in BOOL_FEATURE_LABELS && !SIZED_ONLY.has(k))
    .map(([k]) => BOOL_FEATURE_LABELS[k]);

  // New sized / counted fields from features JSONB
  const feat = (property.features || {}) as Record<string, unknown>;
  const condition   = (feat.condition   as string) || null;
  const year_built  = (feat.year_built  as string) || null;
  const entry_date  = (feat.entry_date  as string) || null;
  const parking     = feat.parking && feat.parking !== "ללא" ? String(feat.parking) : null;
  const balcony_sqm = feat.balcony_sqm ? String(feat.balcony_sqm) : null;
  const storage_sqm = feat.storage_sqm ? String(feat.storage_sqm) : null;
  const garden_sqm  = feat.garden_sqm  ? String(feat.garden_sqm)  : null;

  const images: string[] =
    (property.images as string[])?.length
      ? (property.images as string[])
      : [FALLBACK_IMAGE];

  // Fetch related (same city, different slug, active)
  const { data: relatedRaw } = await supabase
    .from("properties")
    .select("id, slug, url_slug, title, price, updated_price, rooms, area_sqm, city, neighborhood, images")
    .eq("status", "active")
    .eq("city", property.city)
    .neq("id", property.id)
    .limit(3);

  const related: Property[] = (relatedRaw || []).map((p) => ({
    id: p.id,
    slug: publicSlug(p),
    title: p.title,
    price: p.updated_price || p.price || 0,
    rooms: p.rooms || 0,
    area: p.area_sqm || 0,
    city: p.city || "",
    neighborhood: p.neighborhood || "",
    image: p.images?.[0] || FALLBACK_IMAGE,
  }));

  // Resolve coordinates — geocode on first visit if missing, save to DB in background
  let resolvedLat: number | null = property.lat ?? null;
  let resolvedLng: number | null = property.lng ?? null;
  if (!resolvedLat && !resolvedLng && (property.street || property.city)) {
    const coords = await geocodeIsraeliAddress(property.street || "", property.city || "");
    if (coords) {
      resolvedLat = coords.lat;
      resolvedLng = coords.lng;
      after(async () => {
        const admin = await createAdminClient();
        await admin.from("properties").update({ lat: coords.lat, lng: coords.lng }).eq("id", property.id);
      });
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const agentRaw = (property as any).agents as {
    id: string; first_name: string; last_name: string;
    phone: string | null; photo_url: string | null; bio: string | null; slug: string;
    license_number: string | null;
  } | null;

  const agent = agentRaw ? {
    id:             agentRaw.id,
    name:           `${agentRaw.first_name} ${agentRaw.last_name}`,
    phone:          agentRaw.phone          ?? null,
    photo_url:      agentRaw.photo_url      ?? null,
    bio:            agentRaw.bio            ?? null,
    slug:           agentRaw.slug,
    license_number: agentRaw.license_number ?? null,
  } : null;

  // A manually-set updated_price means the marketing price has genuinely
  // changed since the listing was created (see supabase/migrations/
  // properties_updated_price.sql) — Amir republishes it everywhere the
  // moment it's approved, so the public page shows it as THE price, no
  // "was/now" comparison, same as nir-buyers-agent does.
  const effectivePrice = property.updated_price || property.price || 0;

  const propertyForClient = {
    slug: property.slug as string,
    short_code: property.short_code as number,
    title: property.title,
    price: effectivePrice,
    price_type: (property.price_type || "sale") as "sale" | "rent",
    rooms: property.rooms || 0,
    bathrooms: property.bathrooms || 0,
    area: property.area_sqm || 0,
    floor: property.floor || null,
    total_floors: property.total_floors || null,
    city: property.city || "",
    neighborhood: property.neighborhood || "",
    street: property.street || "",
    lat: resolvedLat,
    lng: resolvedLng,
    description: property.description || "",
    features: featuresArr,
    images,
    condition,
    year_built,
    entry_date,
    // Shown only when uploaded. price_flexibility is internal and never passed here.
    floor_plan_url: (property.floor_plan_url as string | null) || null,
    parking,
    balcony_sqm,
    storage_sqm,
    garden_sqm,
    agent,
  };

  // ── JSON-LD structured data ──────────────────────────────────────────────────
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    "name": property.title,
    "description": property.description || undefined,
    "url": `${SITE_URL}${propertyPath(property)}`,
    "image": images,
    "price": effectivePrice || undefined,
    "priceCurrency": "ILS",
    "numberOfRooms": property.rooms || undefined,
    "floorSize": property.area_sqm
      ? { "@type": "QuantitativeValue", "value": property.area_sqm, "unitCode": "MTK" }
      : undefined,
    "address": {
      "@type": "PostalAddress",
      "streetAddress":   property.street      || undefined,
      "addressLocality": property.city        || undefined,
      "addressRegion":   property.neighborhood || undefined,
      "addressCountry":  "IL",
    },
    ...(property.lat && property.lng ? {
      "geo": {
        "@type":     "GeoCoordinates",
        "latitude":  property.lat,
        "longitude": property.lng,
      }
    } : {}),
    "offeredBy": {
      "@type": "RealEstateAgent",
      "name":  "Mango Realty",
      "url":   SITE_URL,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar />
      <PropertyPageClient
        property={propertyForClient}
        related={related}
        googleMapsKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY || ""}
        neighborhoodSection={
          <NeighborhoodLoader
            city={propertyForClient.city}
            neighborhood={propertyForClient.neighborhood}
            street={propertyForClient.street}
            lat={propertyForClient.lat}
            lng={propertyForClient.lng}
          />
        }
      />
      <Footer />
    </>
  );
}
