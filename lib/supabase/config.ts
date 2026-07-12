export function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";

  return { url, anonKey, configured: isValidSupabaseConfig(url, anonKey) };
}

export function isValidSupabaseConfig(url: string, anonKey: string) {
  if (!url || !anonKey) return false;
  if (/PEGA_AQUI|TU_|tu-|AQUI/i.test(url) || /PEGA_AQUI|TU_|tu-|AQUI/i.test(anonKey)) return false;

  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && anonKey.length > 80;
  } catch {
    return false;
  }
}
