"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase-browser";

export default function AccountList({ accounts, myId }) {
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const toggle = async (id, field, current) => {
    setBusy(true);
    try {
      await supabase.from("accounts").update({ [field]: !current }).eq("id", id);
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const removeAccount = async (id) => {
    if (id === myId) return alert("自分自身は削除できません");
    if (!confirm("このアカウントを完全に削除しますか?\n削除するとこのスタッフは二度とログインできなくなります。")) return;
    setBusy(true);
    try {
      // /api/accounts/[id] がAuthユーザーごと完全削除します(退職者の締め出しが完全になります)。
      // 管理者確認・同一事業所確認・最後の管理者保護はAPI側で二重に検証されます。
      const res = await fetch(`/api/accounts/${id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) return alert(json.error || "削除に失敗しました");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ border: "1px solid #E7E2D6", borderRadius: 10, padding: 16 }}>
      <p style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}>登録済みアカウント({accounts.length}名)</p>
      <ul style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {accounts.map((a) => (
          <li key={a.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8, fontSize: 13 }}>
            <span>
              {a.name} {a.is_admin && <b style={{ color: "#2F5D50" }}>(管理者)</b>} {a.night_shift && <span style={{ color: "#B5792E" }}>(夜勤)</span>}
            </span>
            <div style={{ display: "flex", gap: 6 }}>
              <button disabled={busy} onClick={() => toggle(a.id, "is_admin", a.is_admin)} style={btn}>
                {a.is_admin ? "管理者を解除" : "管理者にする"}
              </button>
              <button disabled={busy} onClick={() => toggle(a.id, "night_shift", a.night_shift)} style={btn}>
                {a.night_shift ? "夜勤を解除" : "夜勤にする"}
              </button>
              {a.id !== myId && (
                <button disabled={busy} onClick={() => removeAccount(a.id)} style={{ ...btn, color: "#B54834" }}>
                  削除
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

const btn = { padding: "4px 10px", fontSize: 11, borderRadius: 6, border: "1px solid #DDD8CC", backgroundColor: "#fff", cursor: "pointer" };
