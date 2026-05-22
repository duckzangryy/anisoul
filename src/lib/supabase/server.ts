import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { NextRequest, NextResponse } from "next/server";
import { getSupabaseEnv } from "./env";

function createCookieHandlers(
  getStore: () => { getAll: () => { name: string; value: string }[]; set: (name: string, value: string, options?: object) => void },
  onSet?: (name: string, value: string, options?: object) => void
) {
  return {
    getAll() {
      return getStore().getAll();
    },
    setAll(cookiesToSet: { name: string; value: string; options?: object }[]) {
      cookiesToSet.forEach(({ name, value, options }) => {
        try {
          getStore().set(name, value, options);
          onSet?.(name, value, options);
        } catch {
          // Called from Server Component where cookies are read-only
        }
      });
    },
  };
}

/** Server Components, Server Actions, and Route Handlers (read/write in handlers) */
export async function createClient() {
  const cookieStore = await cookies();
  const { url, key } = getSupabaseEnv();

  return createServerClient(url, key, {
    cookies: createCookieHandlers(
      () => cookieStore,
      (name, value, options) => cookieStore.set(name, value, options)
    ),
  });
}

/**
 * Route Handler / Middleware client — attaches session cookies to the response.
 * Critical for auth callback: exchangeCodeForSession must persist cookies on redirect.
 */
export function createClientFromRequest(
  request: NextRequest,
  response: NextResponse
) {
  const { url, key } = getSupabaseEnv();

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options?: object }[]) {
        cookiesToSet.forEach(({ name, value, options }) => {
          request.cookies.set(name, value);
          response.cookies.set(name, value, options);
        });
      },
    },
  });
}
