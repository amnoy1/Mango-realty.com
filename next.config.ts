import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Resize at the source (Supabase/Unsplash), not on Vercel - see lib/image-loader.ts.
    loader: "custom",
    loaderFile: "./lib/image-loader.ts",
    // Largest version offered is 1920px (Amir 2026-12-31). The default list goes up to 3840,
    // and Meta's crawler took that one for every photo: ~120MB a day of the Supabase quota.
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    remotePatterns: [
      { protocol: "https", hostname: "*.public.blob.vercel-storage.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "*.supabase.co" },
    ],
  },
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion"],
    // Re-visiting the same dynamic route (e.g. clicking back to an admin tab
    // you were just on) reuses the client-side Router Cache for 30s instead of
    // re-running the server component every time.
    staleTimes: { dynamic: 30 },
  },
};

export default nextConfig;
