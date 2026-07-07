import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// サーバー側(Server Component / Route Handler)から呼ぶ用。
// Cookieを介してログイン状態を引き継ぎます。
export function createClient() {
  const cookieStore = cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        get(name) {
          return cookieStore.get(name)?.value;
        },
        set(name, value, options) {
          try {
            cookieStore.set({ name, value, ...options });
          } catch (e) {
            // Server Componentからの呼び出し時は無視してよい(middlewareが担当)
          }
        },
        remove(name, options) {
          try {
            cookieStore.set({ name, value: "", ...options });
          } catch (e) {
            /* noop */
          }
        },
      },
    }
  );
}
