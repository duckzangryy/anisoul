import { isSupabaseConfigured } from "@/lib/validations/env";

export function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const configured = isSupabaseConfigured();
  return {
    url: url ?? "https://placeholder.supabase.co",
    key: key ?? "placeholder-anon-key",
    configured,
    appUrl: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  };
}
