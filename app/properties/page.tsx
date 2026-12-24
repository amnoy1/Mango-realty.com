import { publicSlug } from "@/lib/property-url";
import { createPublicClient } from "@/lib/supabase/server";
import PropertyCard, { type Property } from "@/components/ui/PropertyCard";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=600&q=80";

export const metadata = {
  title: "נכסים למכירה בכפר סבא והשרון",
  alternates: { canonical: "/properties" },
  description: "דירות, וילות ובתים פרטיים למכירה בכפר סבא, אלפי מנשה, רעננה, הרצליה והוד השרון. כל הנכסים של משרד התיווך מנגו נדל\"ן.",
};

// Public listing — no per-visitor data, safe to cache and revalidate periodically
// instead of hitting Supabase fresh on every single page view.
export const revalidate = 300;

export default async function PropertiesPage() {
  const supabase = await createPublicClient();

  const { data } = await supabase
    .from("properties")
    .select("id, slug, url_slug, title, price, updated_price, rooms, area_sqm, city, neighborhood, images, status")
    .in("status", ["active", "sold"])
    .order("published_at", { ascending: false });

  const toCard = (p: NonNullable<typeof data>[number]): Property => ({
    id: p.id,
    slug: publicSlug(p),
    title: p.title,
    price: p.updated_price || p.price || 0,
    rooms: p.rooms || 0,
    area: p.area_sqm || 0,
    city: p.city || "",
    neighborhood: p.neighborhood || "",
    image: p.images?.[0] || FALLBACK_IMAGE,
    sold: p.status === "sold",
  });

  const properties: Property[] = (data || []).filter((p) => p.status === "active").map(toCard);
  const soldProperties: Property[] = (data || []).filter((p) => p.status === "sold").map(toCard);

  return (
    <main className="min-h-screen pt-24 bg-[var(--color-cream)]" dir="rtl">
      <div className="max-w-7xl mx-auto px-4 py-16">

        {/* Header */}
        <div className="mb-12">
          <span className="text-[var(--color-gold)] text-xs font-bold uppercase tracking-[3px] mb-2 block">
            כל הנכסים
          </span>
          <h1 className="text-4xl font-black text-[var(--color-luxury-black)]">
            נכסים מובחרים
          </h1>
          <p className="text-[var(--color-luxury-black)]/40 text-sm mt-2">
            {properties.length} נכסים זמינים
          </p>
        </div>

        {/* Grid */}
        {properties.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        ) : (
          <div className="text-center py-24 text-[var(--color-luxury-black)]/40">
            <p className="text-xl font-bold mb-2">אין נכסים זמינים כרגע</p>
            <p className="text-sm">חזרו בקרוב</p>
          </div>
        )}

        {/* Sold — kept on the site as a track record */}
        {soldProperties.length > 0 && (
          <section className="mt-20">
            <div className="mb-8">
              <span className="text-[var(--color-gold)] text-xs font-bold uppercase tracking-[3px] mb-2 block">
                עסקאות שסגרנו
              </span>
              <h2 className="text-3xl font-black text-[var(--color-luxury-black)]">
                נמכרו
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {soldProperties.map((p) => (
                <PropertyCard key={p.id} property={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
