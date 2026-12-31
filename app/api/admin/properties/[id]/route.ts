import { createAdminClient, createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse, after } from "next/server";
import { revalidatePath } from "next/cache";
import { getNeighborhoodData, cleanPlace } from "@/lib/neighborhood";
import { geocodeIsraeliAddress } from "@/lib/geocode";
import { isAdmin } from "@/lib/admin-auth";
import { addressSlug, freeValue, hebrewSlug } from "@/lib/property-url";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabaseUser = await createClient();
  const { data: { user } } = await supabaseUser.auth.getUser();

  if (!user || !isAdmin(user.email)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const supabase = await createAdminClient();

  const { error } = await supabase.from("properties").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidatePublicPages();
  return NextResponse.json({ success: true });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabaseUser = await createClient();
  const { data: { user } } = await supabaseUser.auth.getUser();

  if (!user || !isAdmin(user.email)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();
  for (const k of ["city", "neighborhood", "street"]) if (typeof body[k] === "string") body[k] = cleanPlace(body[k]);
  const supabase = await createAdminClient();

  // `slug` is the key that leads and conversations hang on: an edit never changes it (Amir 2026-12-23).
  delete body.slug;
  if ("url_slug" in body) {
    const base = hebrewSlug(body.url_slug || "") || addressSlug(body);
    if (base) body.url_slug = await freeValue(base, async (v) =>
      !!(await supabase.from("properties").select("id").eq("url_slug", v).neq("id", id).limit(1).maybeSingle()).data);
    else delete body.url_slug;
  }

  // Auto-geocode if address is present but no lat/lng provided
  if (!body.lat && !body.lng && (body.street || body.city)) {
    const coords = await geocodeIsraeliAddress(body.street || "", body.city || "");
    if (coords) { body.lat = coords.lat; body.lng = coords.lng; }
  }

  const { error } = await supabase.from("properties").update(body).eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // A draft gets its publish date the first time it goes live, and keeps it: the site sorts by it, and
  // the dashboard counts a listing as new for 14 days from it (Amir 2026-12-31).
  if (body.status === "active") {
    const { error: dateError } = await supabase.from("properties")
      .update({ published_at: new Date().toISOString() }).eq("id", id).is("published_at", null);
    if (dateError) console.error("[admin/properties PATCH] published_at failed:", dateError.message);
  }

  revalidatePublicPages();

  // Fire neighborhood analysis after response when property becomes active
  if (body.status === "active" && body.city) {
    after(() => {
      getNeighborhoodData(
        body.city,
        body.neighborhood ?? "",
        body.street ?? "",
        body.lat ?? null,
        body.lng ?? null,
      ).catch((e: unknown) =>
        console.error("[admin/properties PATCH] neighborhood pre-gen failed:", e),
      );
    });
  }

  return NextResponse.json({ success: true });
}

// Public pages are cached (revalidate = 300); refresh them right away so an
// admin save shows up immediately instead of up to 5 minutes later.
function revalidatePublicPages() {
  revalidatePath("/");
  revalidatePath("/properties");
  revalidatePath("/team/[slug]", "page");
  revalidatePath("/properties/[slug]", "page"); // all of them: a changed address must also refresh the old one
}
