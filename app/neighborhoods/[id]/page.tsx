import { publicSlug } from "@/lib/property-url";
import { createPublicClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin, Bus, TrendingUp, ShoppingBag, GraduationCap, Info } from "lucide-react";
import type { Metadata } from "next";
import { getNeighborhoodStats } from "@/lib/market-stats";
import { CITIES } from "@/lib/cities";
import MarketStatsBox from "@/components/market/MarketStatsBox";
import { IMAGE_CREDITS } from "@/lib/image-credits";
import PropertyCard, { type Property } from "@/components/ui/PropertyCard";
import imageLoader from "@/lib/image-loader";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://mango-realty-com.vercel.app";
const FALLBACK = "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=600&q=80";

export const revalidate = 300;

export async function generateMetadata(
  { params }: { params: Promise<{ id: string }> }
): Promise<Metadata> {
  const { id } = await params;
  const supabase = await createPublicClient();
  const { data } = await supabase
    .from("neighborhoods")
    .select("city, neighborhood, image_url")
    .eq("id", id)
    .single();
  if (!data) return {};

  // A neighborhood named like its city (e.g. "כפר סבא") shows the name once.
  const sameAsCity  = data.neighborhood === data.city;
  const title       = sameAsCity ? data.city : `${data.neighborhood}, ${data.city}`;
  const description = sameAsCity
    ? `מידע על ${data.city} — תחבורה, חינוך, מסחר וניתוח שוק`
    : `מידע על שכונת ${data.neighborhood} ב${data.city} — תחבורה, חינוך, מסחר וניתוח שוק`;
  const image       = imageLoader({ src: data.image_url || FALLBACK, width: 1200, quality: 80 }); // resized share preview (egress quota)
  const canonical   = `${SITE_URL}/neighborhoods/${id}`;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      images: [{ url: image, width: 1200, height: 630, alt: title }],
      locale: "he_IL",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
    other: {
      "geo.region":    "IL",
      "geo.placename": title,
    },
  };
}

export default async function NeighborhoodPage(
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createPublicClient();

  const [{ data: n }, { data: others }] = await Promise.all([
    supabase
      .from("neighborhoods")
      .select("id, city, neighborhood, description, transport, socioeconomic, commerce, schools, image_url")
      .eq("id", id)
      .single(),
    supabase
      .from("neighborhoods")
      .select("id, city, neighborhood, image_url")
      .neq("id", id)
      .limit(4),
  ]);

  if (!n) notFound();

  // Live asking-price stats + our own listings in this neighborhood.
  const sameAsCity = n.neighborhood === n.city;
  const [stats, { data: props }] = await Promise.all([
    sameAsCity ? Promise.resolve(null) : getNeighborhoodStats(n.city, n.neighborhood),
    supabase.from("properties")
      .select("id, slug, url_slug, title, price, updated_price, rooms, area_sqm, city, neighborhood, images, status")
      .eq("city", n.city).eq("neighborhood", n.neighborhood).eq("status", "active")
      .order("published_at", { ascending: false }).limit(6),
  ]);
  const ourProps: Property[] = (props || []).map((p) => ({
    id: p.id, slug: publicSlug(p), title: p.title, price: p.updated_price || p.price || 0,
    rooms: p.rooms || 0, area: p.area_sqm || 0, city: p.city || "", neighborhood: p.neighborhood || "",
    image: p.images?.[0] || FALLBACK,
  }));
  const cityPage = CITIES.find((c) => c.name === n.city);

  // Same open format as the city page: every topic shown, no accordion.
  const topics = [
    { key: "transport",     icon: Bus,           title: "תחבורה",               body: n.transport },
    { key: "socioeconomic", icon: TrendingUp,    title: "חתך סוציו-אקונומי",    body: n.socioeconomic },
    { key: "commerce",      icon: ShoppingBag,   title: "תעסוקה, מסחר ובידור", body: n.commerce },
    { key: "schools",       icon: GraduationCap, title: "חינוך",                body: n.schools },
  ].filter((t) => t.body);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Place",
    "name": n.neighborhood === n.city ? n.city : `${n.neighborhood}, ${n.city}`,
    "description": n.description || undefined,
    "image": n.image_url || undefined,
    "url": `${SITE_URL}/neighborhoods/${id}`,
    "address": {
      "@type": "PostalAddress",
      "addressLocality": n.city,
      "addressRegion":   n.neighborhood,
      "addressCountry":  "IL",
    },
  };

  return (
    <>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
    <main className="min-h-screen bg-[var(--color-cream)]" dir="rtl">

      {/* Hero image */}
      <div className="relative h-72 md:h-96">
        <Image
          src={n.image_url || FALLBACK}
          alt={n.neighborhood}
          fill
          className="object-cover"
          priority
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

        {/* Back button */}
        <Link
          href="/neighborhoods"
          className="absolute top-20 right-4 flex items-center gap-2 text-white/80 hover:text-white text-sm transition-colors bg-black/20 backdrop-blur-sm px-3 py-1.5 rounded-full"
        >
          <ArrowRight size={14} />
          כל השכונות
        </Link>

        {/* Title */}
        <div className="absolute bottom-6 right-6 text-right">
          <div className="flex items-center gap-2 text-white/70 mb-1">
            <MapPin size={14} />
            <span className="text-sm">{n.city}</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-white drop-shadow-lg">{n.neighborhood}</h1>
        </div>

        {n.image_url && IMAGE_CREDITS[n.image_url] && (
          <a
            href={IMAGE_CREDITS[n.image_url].source}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute bottom-2 left-3 text-[10px] text-white/70 hover:text-white drop-shadow"
          >
            צילום: {IMAGE_CREDITS[n.image_url].artist} · {IMAGE_CREDITS[n.image_url].license} · ויקימדיה
          </a>
        )}
      </div>

      {/* Content */}
      <div className="max-w-3xl mx-auto px-4 py-10">
        {n.description && (
          <p className="text-[var(--color-luxury-black)]/75 leading-relaxed text-[1.02rem]">{n.description}</p>
        )}

        {topics.length > 0 && (
          <div className="mt-10 space-y-8">
            {topics.map(({ key, icon: Icon, title, body }) => (
              <section key={key}>
                <div className="flex items-center gap-2 mb-2">
                  <Icon size={16} className="text-[var(--color-gold)]" />
                  <h2 className="text-lg font-black text-[var(--color-luxury-black)]">{title}</h2>
                </div>
                <p className="text-[var(--color-luxury-black)]/70 leading-relaxed text-[0.95rem]">{body}</p>
              </section>
            ))}
            <div className="flex items-start gap-1.5 text-[10px] text-[var(--color-luxury-black)]/30">
              <Info size={10} className="mt-0.5 shrink-0" />
              <span>מידע על השכונה נאסף אוטומטית על-ידי בינה מלאכותית ועשוי להשתנות. מעודכן כל 6 חודשים.</span>
            </div>
          </div>
        )}

        {stats && stats.count > 0 && <MarketStatsBox stats={stats} place={n.neighborhood} />}

        {ourProps.length > 0 && (
          <section className="mt-12 pt-10 border-t border-black/8">
            <h2 className="text-xl font-black text-[var(--color-luxury-black)] mb-6">הנכסים שלנו ב{n.neighborhood}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {ourProps.map((p) => <PropertyCard key={p.id} property={p} />)}
            </div>
          </section>
        )}

        {cityPage && (
          <Link
            href={`/cities/${cityPage.slug}`}
            className="mt-10 inline-flex items-center gap-2 text-sm font-bold text-[var(--color-gold)] hover:underline"
          >
            כל השכונות ומדריך העיר {cityPage.name}
          </Link>
        )}

        {/* Other neighborhoods */}
        {!!others?.length && (
          <div className="mt-16 pt-10 border-t border-black/8">
            <h2 className="text-xl font-black text-[var(--color-luxury-black)] mb-6">שכונות נוספות</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {others.map((o) => (
                <Link
                  key={o.id}
                  href={`/neighborhoods/${o.id}`}
                  className="group rounded-xl overflow-hidden block"
                >
                  <div className="relative h-28 rounded-xl overflow-hidden">
                    <Image
                      src={o.image_url || FALLBACK}
                      alt={o.neighborhood}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                      sizes="(max-width: 768px) 50vw, 25vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-2 inset-x-0 text-center px-2">
                      <span className="text-white font-bold text-xs drop-shadow">{o.neighborhood}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  </>
  );
}
