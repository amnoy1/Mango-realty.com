import { createAdminClient, createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse, after } from "next/server";
import { revalidatePath } from "next/cache";
import { getNeighborhoodData, cleanPlace } from "@/lib/neighborhood";
import { geocodeIsraeliAddress } from "@/lib/geocode";
import { isAdmin } from "@/lib/admin-auth";
import { addressSlug, freeValue, hebrewSlug } from "@/lib/property-url";

export async function POST(request: NextRequest) {
  const supabaseUser = await createClient();
  const { data: { user } } = await supabaseUser.auth.getUser();

  if (!user || !isAdmin(user.email)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  for (const k of ["city", "neighborhood", "street"]) if (typeof body[k] === "string") body[k] = cleanPlace(body[k]);
  const supabase = await createAdminClient();

  // Auto-geocode if no lat/lng provided but address exists
  let lat: number | null = body.lat || null;
  let lng: number | null = body.lng || null;
  if (!lat && !lng && (body.street || body.city)) {
    const coords = await geocodeIsraeliAddress(body.street || "", body.city || "");
    if (coords) { lat = coords.lat; lng = coords.lng; }
  }

  // Two listings may carry the same address (sold and listed again): the second gets -2.
  const taken = (column: string) => async (v: string) =>
    !!(await supabase.from("properties").select("id").eq(column, v).limit(1).maybeSingle()).data;
  const urlBase = hebrewSlug(body.url_slug || "") || addressSlug(body);

  const row = {
    slug:             body.slug ? await freeValue(body.slug, taken("slug")) : null,
    url_slug:         urlBase ? await freeValue(urlBase, taken("url_slug")) : null,
    title:            body.title            || null,
    description:      body.description      || null,
    price:            body.price            || null,
    updated_price:    body.updated_price    || null,
    price_type:       body.price_type       || "sale",
    property_type:    body.property_type    || "apartment",
    status:           body.status           || "active",
    rooms:            body.rooms            || null,
    bathrooms:        body.bathrooms        || null,
    area_sqm:         body.area_sqm         || null,
    floor:            body.floor            || null,
    total_floors:     body.total_floors     || null,
    city:             body.city             || null,
    neighborhood:     body.neighborhood     || null,
    street:           body.street           || null,
    features:         body.features         || {},
    images:           body.images           || [],
    lat,
    lng,
    meta_title:       body.meta_title       || null,
    meta_description: body.meta_description || null,
    // Was missing: the agent picked in the form was silently dropped on create,
    // so new listings had no agent card / phone / WhatsApp in the price box.
    agent_id:         body.agent_id         || null,
    video_url:         body.video_url         || null,
    floor_plan_url:    body.floor_plan_url    || null,
    price_flexibility: body.price_flexibility || null,
    published_at:     body.status === "active" ? new Date().toISOString() : null,
  };

  const { data, error } = await supabase
    .from("properties")
    .insert(row)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidatePublicPages();

  // Fire neighborhood analysis after response is sent (non-blocking)
  if (data.status === "active" && data.city) {
    after(() => {
      getNeighborhoodData(
        data.city,
        data.neighborhood ?? "",
        data.street ?? "",
        data.lat ?? null,
        data.lng ?? null,
      ).catch((e: unknown) =>
        console.error("[admin/properties POST] neighborhood pre-gen failed:", e),
      );
    });
  }

  return NextResponse.json({ data });
}

// Public pages are cached (revalidate = 300); refresh them right away so an
// admin save shows up immediately instead of up to 5 minutes later.
function revalidatePublicPages() {
  revalidatePath("/");
  revalidatePath("/properties");
  revalidatePath("/team/[slug]", "page");
  revalidatePath("/properties/[slug]", "page"); // all of them: a changed address must also refresh the old one
}
