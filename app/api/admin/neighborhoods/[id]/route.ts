import { createAdminClient, createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { revalidatePath } from "next/cache";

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
  const supabase = await createAdminClient();

  // Renaming: the site matches a property to its neighborhood row by
  // (city, neighborhood name), so the name must stay unique per city and
  // properties carrying the old name move with it.
  let rename: { city: string; from: string; to: string } | null = null;
  if (typeof body.neighborhood === "string") {
    const to = body.neighborhood.trim();
    const { data: current } = await supabase.from("neighborhoods").select("city, neighborhood").eq("id", id).single();
    if (!to || !current) return NextResponse.json({ error: "שם שכונה חסר" }, { status: 400 });
    body.neighborhood = to;
    if (to !== current.neighborhood) {
      // One index of names (Amir 2026-12-01): only a name that exists for
      // this city in the "רחובות" tab (street_neighborhoods) is allowed.
      const { data: inIndex } = await supabase.from("street_neighborhoods").select("id")
        .eq("city", current.city).eq("neighborhood", to).limit(1);
      if (!inIndex || !inIndex.length) {
        return NextResponse.json({ error: `"${to}" לא מופיע ברשימת השכונות של ${current.city} בטאב "רחובות"` }, { status: 400 });
      }
      const { data: clash } = await supabase.from("neighborhoods").select("id")
        .eq("city", current.city).eq("neighborhood", to).neq("id", id).limit(1);
      if (clash && clash.length) {
        return NextResponse.json({ error: `כבר קיימת שכונה בשם "${to}" ב${current.city}` }, { status: 409 });
      }
      rename = { city: current.city, from: current.neighborhood, to };
    }
  }

  const { error } = await supabase.from("neighborhoods").update(body).eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // A row named like its city is the fallback for properties with no
  // neighborhood; those are not renamed in bulk (they may be in any area).
  if (rename && rename.from && rename.from !== rename.city) {
    await supabase.from("properties").update({ neighborhood: rename.to })
      .eq("city", rename.city).eq("neighborhood", rename.from);
  }
  // Public pages are cached for 5 minutes; refresh them so an admin save
  // (new image, edited text, rename) shows up right away.
  revalidatePath("/", "layout");

  return NextResponse.json({ success: true });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabaseUser = await createClient();
  const { data: { user } } = await supabaseUser.auth.getUser();
  if (!user || !isAdmin(user.email)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const supabase = await createAdminClient();
  const { error } = await supabase.from("neighborhoods").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  revalidatePath("/", "layout");

  return NextResponse.json({ success: true });
}
