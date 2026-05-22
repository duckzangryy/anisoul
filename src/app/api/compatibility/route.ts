import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCompatibilityScore } from "@/lib/services/social";
import { getProfileByUsername, getUserProfile } from "@/lib/services/profiles";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const target = searchParams.get("target");
  if (!target) {
    return NextResponse.json({ error: "target username required" }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const myProfile = await getUserProfile(supabase, user.id);
  const theirProfile = await getProfileByUsername(supabase, target);

  if (!myProfile || !theirProfile) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  const score = getCompatibilityScore(myProfile, theirProfile);
  return NextResponse.json({ compatibility: score });
}
