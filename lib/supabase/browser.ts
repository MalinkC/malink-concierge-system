"use client";

import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseConfig } from "./config";

export function createBrowserSupabase() {
  const { url, anonKey, configured } = getSupabaseConfig();

  if (!configured) {
    throw new Error("Falta configurar Supabase en .env.local.");
  }

  return createBrowserClient(url, anonKey);
}
