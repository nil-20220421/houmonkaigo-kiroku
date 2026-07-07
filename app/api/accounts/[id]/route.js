import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase-server";
import { createAdminClient } from "@/lib/supabase-admin";

// DELETE /api/accounts/[id]
// アカウントの完全削除。データベースの行だけでなく、Supabase Authのユーザー本体も削除します。
// これにより、削除されたスタッフは同じユーザーID・パスワードで二度とログインできなくなります
// (退職者の締め出しが完全になります)。
//
// セキュリティ設計:
//   1. 呼び出し元のログイン状態をCookieから検証(未ログインは401)
//   2. 呼び出し元が管理者であることを確認(一般スタッフは403)
//   3. 削除対象が同じ事業所であることを確認(他事業所への攻撃を遮断)
//   4. 自分自身の削除を拒否(事故防止)
//   5. 最後の管理者の削除を拒否(管理者が0人になる事故を防止)
// これらの検証をすべて通過した場合のみ、service_roleキーで削除を実行します。
export async function DELETE(_req, { params }) {
  const targetId = params.id;

  // 1. 呼び出し元の認証確認
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "ログインが必要です" }, { status: 401 });
  }

  const admin = createAdminClient();

  // 2. 呼び出し元が管理者か
  const { data: caller } = await admin
    .from("accounts")
    .select("org_id, is_admin")
    .eq("id", user.id)
    .single();
  if (!caller || !caller.is_admin) {
    return NextResponse.json({ error: "この操作は管理者のみ行えます" }, { status: 403 });
  }

  // 3. 対象の存在と同一事業所の確認
  const { data: target } = await admin
    .from("accounts")
    .select("id, org_id, is_admin, name")
    .eq("id", targetId)
    .single();
  if (!target || target.org_id !== caller.org_id) {
    return NextResponse.json({ error: "対象のアカウントが見つかりません" }, { status: 404 });
  }

  // 4. 自分自身は削除不可
  if (target.id === user.id) {
    return NextResponse.json({ error: "自分自身は削除できません" }, { status: 400 });
  }

  // 5. 最後の管理者は削除不可
  if (target.is_admin) {
    const { count } = await admin
      .from("accounts")
      .select("id", { count: "exact", head: true })
      .eq("org_id", caller.org_id)
      .eq("is_admin", true);
    if ((count || 0) <= 1) {
      return NextResponse.json(
        { error: "最後の管理者は削除できません。先に別のスタッフに管理者権限を付与してください" },
        { status: 400 }
      );
    }
  }

  // Authユーザーを削除。accountsテーブルの行は外部キー(on delete cascade)により自動で消えます
  const { error: delErr } = await admin.auth.admin.deleteUser(targetId);
  if (delErr) {
    return NextResponse.json({ error: `削除に失敗しました(${delErr.message})` }, { status: 500 });
  }

  return NextResponse.json({ ok: true, deletedName: target.name });
}
