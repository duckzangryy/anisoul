import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getProfileByUsername, enrichProfileWithVibes } from "@/lib/services/profiles";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ username: string }> }
) {
  const { username } = await params;
  const supabase = await createClient();
  const profile = await getProfileByUsername(supabase, username);

  if (!profile) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(enrichProfileWithVibes(profile));
}
