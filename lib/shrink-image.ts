// Shrinks a photo in the browser before it is uploaded (Amir 2026-12-20).
// Supabase's Free plan has 1GB of storage and camera originals averaged ~3MB
// each, while the site never shows more than 2500px. Output is JPEG, which
// every channel that reuses the photo (site, Nir on WhatsApp) accepts.
// Any problem, or no gain in size -> the original file is uploaded as is.
const MAX_SIDE = 2500;
const QUALITY = 0.85;

function hasTransparency(ctx: CanvasRenderingContext2D, w: number, h: number): boolean {
  const { data } = ctx.getImageData(0, 0, w, h);
  for (let i = 3; i < data.length; i += 4) if (data[i] < 255) return true;
  return false;
}

export async function shrinkImage(file: File): Promise<File> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  try {
    // Applies the camera's rotation flag, so portrait photos stay upright
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) { bitmap.close(); return file; }
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    // JPEG has no transparency; a logo or cut-out would turn black
    if (file.type !== "image/jpeg" && hasTransparency(ctx, canvas.width, canvas.height)) return file;

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", QUALITY));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch (e) {
    console.warn("Image shrink failed, uploading the original:", e);
    return file;
  }
}
