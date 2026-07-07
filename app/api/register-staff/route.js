import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase-admin";
import { toInternalEmail } from "@/lib/internal-email";

// POST /api/register-staff
// body: { orgId, userId, name, password }
export async function POST(req) {
  const { orgId, userId, name, password } = await req.json();

  if (!orgId || !userId || !name || !password) {
    return NextResponse.json({ error: "入力が不足しています" }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json({ error: "パスワードは8文字以上にしてください" }, { status: 400 });
  }

  const admin = createAdminClient();

  // 事業所の存在確認
  const { data: org } = await admin.from("organizations").select("org_id").eq("org_id", orgId).single();
  if (!org) {
    return NextResponse.json({ error: "この事業所IDは登録されていません" }, { status: 404 });
  }

  // ユーザーIDの重複確認(事業所内で一意)
  const { data: dup } = await admin
    .from("accounts")
    .select("id")
    .eq("org_id", orgId)
    .eq("user_id", userId)
    .maybeSingle();
  if (dup) {
    return NextResponse.json({ error: "このユーザーIDは既に使われています" }, { status: 409 });
  }

  const internalEmail = toInternalEmail(orgId, userId);
  const { data: authUser, error: authErr } = await admin.auth.admin.createUser({
    email: internalEmail,
    password,
    email_confirm: true,
  });
  if (authErr) {
    return NextResponse.json({ error: `登録に失敗しました(${authErr.message})` }, { status: 500 });
  }

  const { error: accErr } = await admin.from("accounts").insert({
    id: authUser.user.id,
    org_id: orgId,
    user_id: userId,
    name,
    is_admin: false,
    agreed_at: new Date().toISOString(),
  });
  if (accErr) {
    return NextResponse.json({ error: `登録に失敗しました(${accErr.message})` }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
