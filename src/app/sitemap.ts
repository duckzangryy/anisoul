import type { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/validations/env";

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: BASE_URL, lastModified: new Date(), changeFrequency: "weekly", priority: 1 },
    { url: `${BASE_URL}/explore`, changeFrequency: "daily", priority: 0.9 },
    { url: `${BASE_URL}/trending`, changeFrequency: "daily", priority: 0.9 },
    { url: `${BASE_URL}/auth/login`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${BASE_URL}/auth/signup`, changeFrequency: "monthly", priority: 0.5 },
  ];

  if (!isSupabaseConfigured()) return staticRoutes;

  try {
    const supabase = await createClient();
    const { data: profiles } = await supabase
      .from("profiles")
      .select("username, updated_at")
      .eq("is_public", true)
      .limit(500);

    const profileRoutes: MetadataRoute.Sitemap =
      profiles?.map((p) => ({
        url: `${BASE_URL}/${p.username}`,
        lastModified: p.updated_at ? new Date(p.updated_at) : new Date(),
        changeFrequency: "weekly" as const,
        priority: 0.7,
      })) ?? [];

    return [...staticRoutes, ...profileRoutes];
  } catch {
    return staticRoutes;
  }
}
