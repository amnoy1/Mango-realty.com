"use client";

// One floor-plan image (תשריט) per property (Amir 2026-11-12). Same two-step
// upload as ImageUploader: a signed URL from /api/admin/upload-images, then a
// direct PUT to Supabase Storage, so the file never passes through Vercel.

import { useRef, useState } from "react";

export default function FloorPlanUploader({
  url,
  onChange,
  propertySlug,
}: {
  url: string;
  onChange: (url: string) => void;
  propertySlug?: string;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function upload(file: File) {
    if (!file.type.startsWith("image/")) { setError("רק קובץ תמונה (JPG / PNG)"); return; }
    if (file.size > 10 * 1024 * 1024) { setError("הקובץ גדול מ-10MB"); return; }
    setUploading(true);
    setError(null);
    try {
      const signRes = await fetch("/api/admin/upload-images", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filenames: [`floor-plan-${file.name}`], slug: propertySlug }),
      });
      const signJson = await signRes.json().catch(() => ({}));
      const slot = signJson.uploads?.[0];
      if (!signRes.ok || !slot) throw new Error(signJson.error || `שגיאת שרת ${signRes.status}`);
      const putRes = await fetch(slot.signedUrl, {
        method: "PUT",
        body: file,
        headers: { "Content-Type": file.type || "image/jpeg" },
      });
      if (!putRes.ok) throw new Error(`HTTP ${putRes.status}`);
      onChange(slot.publicUrl);
    } catch (e) {
      setError(e instanceof Error ? e.message : "שגיאה לא ידועה");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-2">
      {url ? (
        <div className="flex items-start gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={url} alt="תשריט" className="w-40 h-28 object-contain border border-gray-200 rounded-lg bg-white" />
          <div className="flex flex-col gap-2">
            <button type="button" onClick={() => inputRef.current?.click()}
              className="text-xs text-[#F5A623] hover:underline text-right">החלף תשריט</button>
            <button type="button" onClick={() => onChange("")}
              className="text-xs text-red-500 hover:underline text-right">הסר תשריט</button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => inputRef.current?.click()} disabled={uploading}
          className="w-full border border-dashed border-gray-300 rounded-lg px-3 py-4 text-sm text-gray-500 hover:border-[#F5A623] hover:text-[#F5A623] transition-colors">
          {uploading ? "מעלה..." : "+ העלאת תשריט (תמונה)"}
        </button>
      )}
      <input ref={inputRef} type="file" accept="image/*" className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); }} />
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
