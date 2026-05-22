"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { commentSchema } from "@/lib/validations/profile";

export async function followProfile(profileId: string, username: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  const { data: existing } = await supabase
    .from("followers")
    .select("id")
    .eq("follower_id", user.id)
    .eq("following_id", profileId)
    .maybeSingle();

  if (existing) {
    await supabase.from("followers").delete().eq("id", existing.id);
  } else {
    await supabase.from("followers").insert({
      follower_id: user.id,
      following_id: profileId,
    });
  }

  revalidatePath(`/${username}`);
  return { success: true };
}

export async function likeProfile(profileId: string, username: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  const { data: existing } = await supabase
    .from("likes")
    .select("id")
    .eq("user_id", user.id)
    .eq("profile_id", profileId)
    .maybeSingle();

  if (existing) {
    await supabase.from("likes").delete().eq("id", existing.id);
  } else {
    await supabase.from("likes").insert({ user_id: user.id, profile_id: profileId });
  }

  revalidatePath(`/${username}`);
  return { success: true };
}

export async function postComment(profileId: string, content: string, username: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  const parsed = commentSchema.safeParse({ profile_id: profileId, content });
  if (!parsed.success) return { error: "Invalid comment" };

  const { error } = await supabase.from("comments").insert({
    profile_id: profileId,
    author_id: user.id,
    content: parsed.data.content,
  });

  if (error) return { error: error.message };
  revalidatePath(`/${username}`);
  return { success: true };
}
