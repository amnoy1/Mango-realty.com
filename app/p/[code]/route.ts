import { NextRequest, NextResponse } from "next/server";
import { createPublicClient } from "@/lib/supabase/server";
import { propertyPath } from "@/lib/property-url";

// The short link of a property, /p/1001 (Amir 2026-12-23). `?s=whatsapp` becomes the utm tags, so the link itself
// stays short and GA4 still shows which shares bring visitors. Temporary redirect: the address behind it may change.
export async function GET(request: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const to = new URL("/properties", request.nextUrl.origin);

  if (/^\d{1,9}$/.test(code)) {
    const supabase = await createPublicClient();
    const { data } = await supabase.from("properties").select("slug, url_slug").eq("short_code", Number(code)).maybeSingle();
    if (data) to.pathname = propertyPath(data);
  }

  request.nextUrl.searchParams.forEach((v, k) => { if (k !== "s") to.searchParams.set(k, v); });
  const source = request.nextUrl.searchParams.get("s");
  if (source && /^[a-z_]{1,30}$/.test(source)) {
    to.searchParams.set("utm_source", source);
    to.searchParams.set("utm_medium", "share");
    to.searchParams.set("utm_campaign", "property_share");
  }
  return NextResponse.redirect(to, 307);
}
