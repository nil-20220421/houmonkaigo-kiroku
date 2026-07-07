import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase-admin";
import { toInternalEmail } from "@/lib/internal-email";

// POST /api/register-org
// body: { email, password, orgName, adminName, userId }
// 会員登録+事業所作成+管理者アカウント作成を1つのAPIでまとめて行います。
// service_role キーを使うため、メール確認なしで即ログイン可能な状態を作れます。
export async function POST(req) {
  const { email, password, orgName, adminName, userId } = await req.json();

  if (!email || !password || !orgName || !adminName || !userId) {
    return NextResponse.json({ error: "入力が不足しています" }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json({ error: "パスワードは8文字以上にしてください" }, { status: 400 });
  }

  const admin = createAdminClient();

  // 1. 事業所IDを発行(SQL関数 generate_org_id を利用)
  const { data: orgIdData, error: orgIdErr } = await admin.rpc("generate_org_id");
  if (orgIdErr) {
    return NextResponse.json({ error: "事業所IDの発行に失敗しました" }, { status: 500 });
  }
  const orgId = orgIdData;

  // 2. 事業所レコードを作成
  const { error: orgErr } = await admin
    .from("organizations")
    .insert({ org_id: orgId, name: orgName, owner_email: email.toLowerCase(), plan: "free" });
  if (orgErr) {
    return NextResponse.json({ error: `事業所の作成に失敗しました(${orgErr.message})` }, { status: 500 });
  }

  // 3. 会員(オーナー)のAuthユーザーを作成。実メールなのでパスワード再設定にも使えます
  const { data: memberAuth, error: memberAuthErr } = await admin.auth.admin.createUser({
    email: email.toLowerCase(),
    password,
    email_confirm: true,
  });
  if (memberAuthErr) {
    return NextResponse.json({ error: `会員登録に失敗しました(${memberAuthErr.message})` }, { status: 500 });
  }
  await admin.from("members").insert({
    id: memberAuth.user.id,
    email: email.toLowerCase(),
    org_id: orgId,
    plan: "free",
  });

  // 4. 管理者のログイン用Authユーザーを作成(内部メール方式。事業所ID+ユーザーIDでログイン)
  const internalEmail = toInternalEmail(orgId, userId);
  const { data: adminAuth, error: adminAuthErr } = await admin.auth.admin.createUser({
    email: internalEmail,
    password,
    email_confirm: true,
  });
  if (adminAuthErr) {
    return NextResponse.json({ error: `管理者アカウントの作成に失敗しました(${adminAuthErr.message})` }, { status: 500 });
  }
  const { error: accountErr } = await admin.from("accounts").insert({
    id: adminAuth.user.id,
    org_id: orgId,
    user_id: userId,
    name: adminName,
    is_admin: true,
    agreed_at: new Date().toISOString(),
  });
  if (accountErr) {
    return NextResponse.json({ error: `管理者アカウントの登録に失敗しました(${accountErr.message})` }, { status: 500 });
  }

  return NextResponse.json({ orgId });
}
