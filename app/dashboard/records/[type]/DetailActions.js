"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase-browser";

// 「編集・削除は管理者のみ」はここ(画面)だけでなく、Supabase側のRLSでも強制されています。
export default function DetailActions({ typeId, recordId, isAdmin, myName, readBy }) {
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const supabase = createClient();
  const alreadyRead = readBy.includes(myName);

  const markRead = async () => {
    setBusy(true);
    try {
      await supabase.from("records").update({ read_by: [...readBy, myName] }).eq("id", recordId);
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("この記録を削除しますか?")) return;
    setBusy(true);
    try {
      const { error } = await supabase.from("records").delete().eq("id", recordId);
      if (error) return alert(`削除に失敗しました(${error.message})`);
      router.push(`/dashboard/records/${typeId}`);
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
      {!alreadyRead && (
        <button onClick={markRead} disabled={busy} style={buttonStyle}>
          確認済みにする
        </button>
      )}
      {isAdmin && (
        <>
          <a href={`/dashboard/records/${typeId}/${recordId}/edit`} style={outlineStyle}>
            編集
          </a>
          <button onClick={handleDelete} disabled={busy} style={{ ...outlineStyle, color: "#B54834" }}>
            削除
          </button>
        </>
      )}
    </div>
  );
}

const buttonStyle = {
  padding: "8px 14px",
  backgroundColor: "#2F5D50",
  color: "#fff",
  border: "none",
  borderRadius: 8,
  fontSize: 13,
  cursor: "pointer",
};
const outlineStyle = { ...buttonStyle, backgroundColor: "#fff", color: "#24312C", border: "1px solid #DDD8CC" };
