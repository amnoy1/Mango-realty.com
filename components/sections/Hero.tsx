import { createPublicClient } from "@/lib/supabase/server";
import HeroSlider from "./HeroSlider";
import imageLoader from "@/lib/image-loader";

// Amir picks the slider properties with the star in the admin; the 5 newest
// starred ones show. Photos are resized copies (2500px stays sharp on large
// screens), never the originals: 8 originals were ~25MB per homepage visit and
// used up the Supabase egress quota (2026-12-20).
const MAX_SLIDES = 5;
const SLIDE_WIDTH = 2500;

export default async function Hero() {
  const supabase = await createPublicClient();

  const activeWithImages = () =>
    supabase
      .from("properties")
      .select("slug, title, images")
      .eq("status", "active")
      .not("images", "is", null)
      .order("created_at", { ascending: false })
      .limit(20);

  // First the starred properties, then fall back to all active
  const { data: starred } = await activeWithImages().eq("features->>hero", "true");
  const pool = starred?.length ? starred : (await activeWithImages()).data ?? [];

  const slides = pool
    .filter(p => p.images?.[0])
    .slice(0, MAX_SLIDES)
    .map(p => ({
      image: imageLoader({ src: p.images[0] as string, width: SLIDE_WIDTH, quality: 80 }),
      title: p.title as string,
      slug:  p.slug  as string,
    }));

  return <HeroSlider slides={slides} />;
}
