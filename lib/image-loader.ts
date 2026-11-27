// Custom next/image loader (2026-11-28).
// Vercel's image optimization quota on this plan ran out and every image not
// already cached started returning 402 OPTIMIZED_IMAGE_REQUEST_PAYMENT_REQUIRED,
// so photos vanished from property, neighborhood and team pages. Resizing now
// happens at the source instead of on Vercel:
// - Supabase Storage: the render endpoint resizes on the fly. resize=contain is
//   required - without it a width-only request stretches the image.
// - Unsplash: its own w/q params.
// - Anything else (local /logo.png, Vercel Blob): served as is.
type LoaderArgs = { src: string; width: number; quality?: number };

export default function imageLoader({ src, width, quality }: LoaderArgs): string {
  const q = quality || 75;

  if (src.includes(".supabase.co/storage/v1/object/public/")) {
    const base = src.split("?")[0].replace("/storage/v1/object/public/", "/storage/v1/render/image/public/");
    return `${base}?width=${width}&quality=${q}&resize=contain`;
  }

  if (src.startsWith("https://images.unsplash.com/")) {
    const url = new URL(src);
    url.searchParams.set("w", String(width));
    url.searchParams.set("q", String(q));
    url.searchParams.set("auto", "format");
    return url.toString();
  }

  // Local files and other hosts: no resizing available, keep the original.
  // The width marker keeps next/image's srcset entries distinct.
  if (src.startsWith("/")) return `${src}?w=${width}`;
  return src;
}
