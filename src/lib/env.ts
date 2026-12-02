/**
 * Server-only environment configuration loader.
 * Never prefix private keys with NEXT_PUBLIC_ so they are never bundled into client JS.
 */

function readServerEnv(name: string): string | null {
  if (typeof window !== "undefined") {
    throw new Error("Server environment variables cannot be read in browser code.");
  }
  const value = process.env[name];
  return value && value.trim().length > 0 ? value.trim() : null;
}

export function getServerConfig() {
  return {
    nodeEnv: process.env.NODE_ENV || "production",
    isProduction: process.env.NODE_ENV === "production",
    sessionSecret: readServerEnv("SESSION_SECRET"),
    databaseUrl: readServerEnv("DATABASE_URL"),
    supabaseUrl: readServerEnv("SUPABASE_URL"),
    supabaseAnonKey: readServerEnv("SUPABASE_ANON_KEY"),
    supabaseServiceRoleKey: readServerEnv("SUPABASE_SERVICE_ROLE_KEY"),
    aiApiKey: readServerEnv("AI_API_KEY"),
    allowedOrigin: readServerEnv("ALLOWED_ORIGIN"),
  };
}
