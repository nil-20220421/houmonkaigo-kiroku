import { createBrowserClient } from "@supabase/ssr";

// クライアント(ブラウザ)側から呼ぶ用。ログイン画面・各画面のコンポーネントで使用します。
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}
