import { createPublicClient } from "@/lib/supabase/server";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { CITIES } from "@/lib/cities";
import { getCityStats, formatPrice } from "@/lib/market-stats";

// "מדריכים" (Amir, 2026-12-01): the nav item opens this page. Cities that have
// a full guide page (lib/cities.ts) come first, each as a big guide card with
// its neighborhoods under it; every other city's neighborhood pages follow, so
// no existing page loses its way in. The URL stays /neighborhoods (links and
// Google already know it).
export const metadata: Metadata = {
  title: "מדריכי ערים ושכונות",
  alternates: { canonical: "/neighborhoods" },
  description: "מדריכי ערים ושכונות בשרון: מחירי שיווק עדכניים, תחבורה, חינוך, מסחר ואופי כל שכונה",
};

export const revalidate = 300;

const FALLBACK = "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=600&q=80";

interface Row { id: string; city: string; neighborhood: string; description: string | null; image_url: string | null }

function NeighborhoodGrid({ rows }: { rows: Row[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {rows.map((n) => (
        <Link key={n.id} href={`/neighborhoods/${n.id}`} className="group text-right rounded-2xl overflow-hidden block">
          <div className="relative h-48 rounded-2xl overflow-hidden shadow-[0_2px_16px_rgba(0,0,0,0.08)] group-hover:shadow-[0_8px_32px_rgba(0,0,0,0.14)] transition-shadow">
            <Image
              src={n.image_url || FALLBACK}
              alt={n.neighborhood}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
            <div className="absolute bottom-4 inset-x-0 text-center px-4">
              <span className="text-white font-black text-xl tracking-wide drop-shadow-md">{n.neighborhood}</span>
            </div>
          </div>
          {n.description && (
            <p className="pt-3 px-1 text-sm text-[var(--color-luxury-black)]/55 line-clamp-2">{n.description}</p>
          )}
        </Link>
      ))}
    </div>
  );
}

export default async function NeighborhoodsPage() {
  const supabase = await createPublicClient();
  const { data } = await supabase
    .from("neighborhoods")
    .select("id, city, neighborhood, description, image_url")
    .order("city");
  const all = (data || []) as Row[];
  const byName = (a: Row, b: Row) => a.neighborhood.localeCompare(b.neighborhood, "he");

  const guideCities = CITIES.filter((c) => all.some((n) => n.city === c.name));
  const guides = await Promise.all(guideCities.map(async (c) => {
    const rows = all.filter((n) => n.city === c.name).sort(byName);
    const stats = await getCityStats(c.name);
    return { c, rows, stats: stats.city, image: c.heroImage || rows.find((r) => r.image_url)?.image_url || FALLBACK };
  }));

  const guideNames = new Set(guideCities.map((c) => c.name));
  const otherCities = [...new Set(all.filter((n) => !guideNames.has(n.city)).map((n) => n.city))];

  return (
    <main className="min-h-screen pt-24 bg-[var(--color-cream)]" dir="rtl">
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="mb-10">
          <span className="text-[var(--color-gold)] text-xs font-bold uppercase tracking-[3px] mb-2 block">ניתוח שוק</span>
          <h1 className="text-4xl font-black text-[var(--color-luxury-black)]">מדריכי ערים ושכונות</h1>
        </div>

        {!all.length && <p className="text-[var(--color-luxury-black)]/50 text-center py-24">אין שכונות כרגע</p>}

        {guides.map(({ c, rows, stats, image }) => (
          <section key={c.slug} className="mb-16">
            {/* City guide card */}
            <Link href={`/cities/${c.slug}`} className="group relative block h-72 md:h-80 rounded-3xl overflow-hidden mb-10">
              <Image src={image} alt={c.name} fill className="object-cover group-hover:scale-[1.03] transition-transform duration-700" sizes="100vw" priority />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
              <div className="absolute bottom-0 inset-x-0 p-6 md:p-8 text-right">
                <h2 className="text-3xl md:text-4xl font-black text-white drop-shadow-lg">מדריך {c.name}</h2>
                <p className="text-white/85 mt-2 max-w-2xl text-sm md:text-base">{c.tagline}</p>
                {stats.average !== null && (
                  <p className="text-white/75 mt-2 text-sm">
                    מחיר מבוקש ממוצע עכשיו: {formatPrice(stats.average)} · {stats.count} נכסים למגורים בשוק
                  </p>
                )}
                <span className="inline-block mt-4 rounded-full bg-[var(--color-gold)] text-[var(--color-luxury-black)] font-bold text-sm px-5 py-2 group-hover:brightness-110">
                  למדריך העיר ומחירי השוק
                </span>
              </div>
            </Link>

            <h2 className="text-2xl font-black text-[var(--color-luxury-black)] mb-6">השכונות של {c.name}</h2>
            <NeighborhoodGrid rows={rows} />
          </section>
        ))}

        {otherCities.length > 0 && (
          <section className="pt-10 border-t border-black/8">
            <h2 className="text-2xl font-black text-[var(--color-luxury-black)] mb-8">ערים נוספות</h2>
            {otherCities.map((city) => (
              <div key={city} className="mb-10">
                <h3 className="text-lg font-black text-[var(--color-luxury-black)] mb-4">{city}</h3>
                <NeighborhoodGrid rows={all.filter((n) => n.city === city).sort(byName)} />
              </div>
            ))}
          </section>
        )}
      </div>
    </main>
  );
}
