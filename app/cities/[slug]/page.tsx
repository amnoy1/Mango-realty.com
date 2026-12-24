import { publicSlug } from "@/lib/property-url";
import { createAdminClient, createPublicClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { MapPin, Users, Briefcase, TrainFront, GraduationCap, Trees, Home } from "lucide-react";
import type { Metadata } from "next";
import { CITIES, getCity } from "@/lib/cities";
import { getCityStats, formatPrice } from "@/lib/market-stats";
import MarketStatsBox from "@/components/market/MarketStatsBox";
import { IMAGE_CREDITS } from "@/lib/image-credits";
import PropertyCard, { type Property } from "@/components/ui/PropertyCard";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://mango-realty-com.vercel.app";
const FALLBACK = "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=1600&q=80";
const ICONS = { socioeconomic: Users, employment: Briefcase, transport: TrainFront, education: GraduationCap, leisure: Trees };

export const revalidate = 300;

export function generateStaticParams() {
  return CITIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const c = getCity(slug);
  if (!c) return {};
  const title = `נדל"ן ב${c.name}: שכונות, מחירים ואיכות חיים`;
  const description = `${c.name} — חתך סוציו-אקונומי, תעסוקה, תחבורה וחינוך, מדריך לכל השכונות ומחירי שיווק עדכניים של דירות למכירה.`;
  return {
    title,
    description,
    alternates: { canonical: `/cities/${c.slug}` },
    openGraph: { title, description, url: `${SITE_URL}/cities/${c.slug}`, locale: "he_IL", type: "website" },
    other: { "geo.region": "IL", "geo.placename": c.name },
  };
}

export default async function CityPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = getCity(slug);
  if (!c) notFound();

  const admin = await createAdminClient();
  const pub = await createPublicClient();
  const [{ data: streets }, { data: pages }, { data: props }, stats] = await Promise.all([
    // The neighborhood list = the "רחובות" admin tab (same names the stats use).
    admin.from("street_neighborhoods").select("neighborhood").eq("city", c.name).limit(5000),
    pub.from("neighborhoods").select("id, neighborhood, image_url").eq("city", c.name),
    pub.from("properties")
      .select("id, slug, url_slug, title, price, updated_price, rooms, area_sqm, city, neighborhood, images, status")
      .eq("city", c.name).eq("status", "active").order("published_at", { ascending: false }).limit(6),
    getCityStats(c.name),
  ]);

  const pageByName = new Map((pages || []).map((p) => [p.neighborhood, p]));
  const hoods = [...new Set((streets || []).map((s) => s.neighborhood).filter(Boolean))]
    .sort((a, b) => (stats.counts[b] || 0) - (stats.counts[a] || 0) || a.localeCompare(b, "he"));
  const heroImage = c.heroImage || (pages || []).find((p) => p.image_url)?.image_url || FALLBACK;

  const ourProps: Property[] = (props || []).map((p) => ({
    id: p.id, slug: publicSlug(p), title: p.title, price: p.updated_price || p.price || 0,
    rooms: p.rooms || 0, area: p.area_sqm || 0, city: p.city || "", neighborhood: p.neighborhood || "",
    image: p.images?.[0] || FALLBACK,
  }));

  // FAQ: the hand-written answers plus one built from today's live stats.
  const four = stats.city.byRooms.find((r) => r.label.startsWith("4"));
  const faq = [
    ...(four ? [{
      q: `כמה עולה דירת 4 חדרים ב${c.name} עכשיו?`,
      a: `לפי ${four.count} דירות 4 חדרים שמוצעות ברגע זה למכירה ב${c.name}, המחיר המבוקש הממוצע עכשיו הוא כ-${formatPrice(four.average!)}. זהו מחיר שיווק, לא מחיר עסקה.`,
    }] : []),
    ...c.faq,
  ];

  const jsonLd = [
    {
      "@context": "https://schema.org", "@type": "City", name: c.name, description: c.intro,
      url: `${SITE_URL}/cities/${c.slug}`, containedInPlace: { "@type": "Country", name: "ישראל" },
    },
    {
      "@context": "https://schema.org", "@type": "FAQPage",
      mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <main className="min-h-screen bg-[var(--color-cream)]" dir="rtl">
        <div className="relative h-72 md:h-96">
          <Image src={heroImage} alt={c.name} fill className="object-cover" priority sizes="100vw" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
          <div className="absolute bottom-6 right-6 left-6 text-right">
            <div className="flex items-center gap-2 text-white/70 mb-1">
              <MapPin size={14} />
              <span className="text-sm">השרון</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-white drop-shadow-lg">נדל&quot;ן ב{c.name}</h1>
            <p className="text-white/85 mt-2 max-w-2xl text-sm md:text-base">{c.tagline}</p>
          </div>
          {IMAGE_CREDITS[heroImage] && (
            <a
              href={IMAGE_CREDITS[heroImage].source}
              target="_blank"
              rel="noopener noreferrer"
              className="absolute bottom-2 left-3 text-[10px] text-white/70 hover:text-white drop-shadow"
            >
              צילום: {IMAGE_CREDITS[heroImage].artist} · {IMAGE_CREDITS[heroImage].license} · ויקימדיה
            </a>
          )}
        </div>

        <div className="max-w-3xl mx-auto px-4 py-10">
          <p className="text-[var(--color-luxury-black)]/75 leading-relaxed text-[1.02rem]">{c.intro}</p>

          <div className="mt-10 space-y-8">
            {c.sections.map((s) => {
              const Icon = ICONS[s.key];
              return (
                <section key={s.key}>
                  <div className="flex items-center gap-2 mb-2">
                    <Icon size={16} className="text-[var(--color-gold)]" />
                    <h2 className="text-lg font-black text-[var(--color-luxury-black)]">{s.title}</h2>
                  </div>
                  <p className="text-[var(--color-luxury-black)]/70 leading-relaxed text-[0.95rem]">{s.body}</p>
                </section>
              );
            })}
            <section>
              <div className="flex items-center gap-2 mb-2">
                <Home size={16} className="text-[var(--color-gold)]" />
                <h2 className="text-lg font-black text-[var(--color-luxury-black)]">שוק הנדל&quot;ן</h2>
              </div>
              <p className="text-[var(--color-luxury-black)]/70 leading-relaxed text-[0.95rem]">{c.realEstate}</p>
            </section>
          </div>

          <MarketStatsBox stats={stats.city} place={c.name} />

          {/* Neighborhoods */}
          <section className="mt-12 pt-10 border-t border-black/8">
            <h2 className="text-xl font-black text-[var(--color-luxury-black)] mb-1">השכונות של {c.name}</h2>
            <p className="text-sm text-[var(--color-luxury-black)]/50 mb-6">{hoods.length} שכונות. לחצו על שכונה לניתוח מלא ולמחירים בה.</p>
            <ul className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {hoods.map((h) => {
                const page = pageByName.get(h);
                const n = stats.counts[h] || 0;
                const inner = (
                  <>
                    <span className="font-bold text-[var(--color-luxury-black)]">{h}</span>
                    <span className="block text-xs text-[var(--color-luxury-black)]/45 mt-0.5">
                      {n ? `${n} נכסים בשוק` : "אין כרגע נכסים בשוק"}
                    </span>
                  </>
                );
                return (
                  <li key={h}>
                    {page ? (
                      <Link href={`/neighborhoods/${page.id}`} className="block rounded-xl bg-white px-4 py-3 hover:ring-1 hover:ring-[var(--color-gold)] transition">
                        {inner}
                      </Link>
                    ) : (
                      <div className="rounded-xl bg-white/60 px-4 py-3">{inner}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Our listings */}
          {ourProps.length > 0 && (
            <section className="mt-12 pt-10 border-t border-black/8">
              <h2 className="text-xl font-black text-[var(--color-luxury-black)] mb-6">הנכסים שלנו ב{c.name}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {ourProps.map((p) => <PropertyCard key={p.id} property={p} />)}
              </div>
            </section>
          )}

          {c.slug === "kfar-saba" && (
            <p className="mt-12 text-[var(--color-luxury-black)]/75">
              מחפשים ליווי בקנייה או במכירה? הכירו את{" "}
              <Link href="/mesrad-tivuch-kfar-saba" className="font-bold underline decoration-[var(--color-gold)] decoration-2 underline-offset-4">
                משרד התיווך שלנו בכפר סבא
              </Link>.
            </p>
          )}

          {/* FAQ */}
          <section className="mt-12 pt-10 border-t border-black/8">
            <h2 className="text-xl font-black text-[var(--color-luxury-black)] mb-4">שאלות נפוצות על {c.name}</h2>
            <div className="divide-y divide-black/[0.06]">
              {faq.map((f) => (
                <details key={f.q} className="py-3.5 group">
                  <summary className="cursor-pointer font-semibold text-[var(--color-luxury-black)] text-[0.95rem]">{f.q}</summary>
                  <p className="mt-2 text-sm text-[var(--color-luxury-black)]/70 leading-relaxed">{f.a}</p>
                </details>
              ))}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
