function normalizeUrl(raw: string | undefined, fallback: string): string {
  const value = (raw ?? "").trim();
  if (!value) {
    return fallback;
  }
  return value.replace(/\/+$/, "");
}

function isPlaceholderSupabaseUrl(url: string): boolean {
  return (
    url.length === 0 ||
    url.includes("your-project-ref.supabase.co") ||
    url === "https://example.supabase.co"
  );
}

function isPlaceholderAnonKey(key: string): boolean {
  return key.length === 0 || key === "your-supabase-anon-key";
}

const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
const supabaseAnonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim();

export const env = {
  apiBaseUrl: normalizeUrl(
    process.env.NEXT_PUBLIC_API_BASE_URL,
    "http://localhost:8000",
  ),
  appUrl: normalizeUrl(process.env.NEXT_PUBLIC_APP_URL, "http://localhost:3000"),
  supabaseUrl,
  supabaseAnonKey,
  isSupabaseConfigured:
    !isPlaceholderSupabaseUrl(supabaseUrl) &&
    !isPlaceholderAnonKey(supabaseAnonKey),
} as const;
