import { createClient as createSupabaseClient } from "@supabase/supabase-js";

// service_role キーを使う特権クライアント。
// サーバー(API Route)からのみ呼び出し、絶対にブラウザへ渡さないこと。
export function createAdminClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
}
