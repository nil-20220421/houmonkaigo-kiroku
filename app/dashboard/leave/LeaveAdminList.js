"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase-browser";

export default function LeaveAdminList({ items }) {
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectNote, setRejectNote] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const decide = async (id, status, note) => {
    setBusy(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      const { data: account } = await supabase.from("accounts").select("name").eq("id", user.id).single();
      await supabase
        .from("leave_log")
        .update({ status, decided_by: account.name, decided_at: new Date().toISOString(), decide_note: note || null })
        .eq("id", id);
      router.refresh();
    } finally {
      setBusy(false);
      setRejectTarget(null);
      setRejectNote("");
    }
  };

  if (items.length === 0) return <p style={{ fontSize: 13, color: "#9B9587" }}>承認待ちの申請はありません。</p>;

  return (
    <>
      <ul style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {items.map((l) => (
          <li key={l.id} style={{ border: "1px solid #E7E2D6", borderRadius: 8, padding: 10, fontSize: 13 }}>
            <p style={{ fontWeight: 600 }}>
              {l.name} ・ {l.kind} ・ {l.start_date}
              {l.end_date && l.end_date !== l.start_date ? `〜${l.end_date}` : ""}
            </p>
            {l.reason && <p style={{ fontSize: 12, color: "#9B9587", marginTop: 4 }}>{l.reason}</p>}
            <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
              <button onClick={() => decide(l.id, "approved")} disabled={busy} style={approveStyle}>
                承認
              </button>
              <button onClick={() => setRejectTarget(l)} disabled={busy} style={rejectStyle}>
                差戻し
              </button>
            </div>
          </li>
        ))}
      </ul>

      {rejectTarget && (
        <div style={overlayStyle}>
          <div style={dialogStyle}>
            <p style={{ fontWeight: 700, marginBottom: 8 }}>{rejectTarget.name}さんの申請を差戻します</p>
            <textarea
              value={rejectNote}
              onChange={(e) => setRejectNote(e.target.value)}
              rows={3}
              placeholder="差戻しの理由(本人に表示されます)"
              style={{ width: "100%", padding: 8, border: "1px solid #DDD8CC", borderRadius: 8, boxSizing: "border-box", marginBottom: 12 }}
            />
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={() => setRejectTarget(null)} style={{ flex: 1, padding: 10, borderRadius: 8, border: "1px solid #DDD8CC", backgroundColor: "#fff" }}>
                キャンセル
              </button>
              <button onClick={() => decide(rejectTarget.id, "rejected", rejectNote)} style={{ flex: 1, padding: 10, borderRadius: 8, border: "none", backgroundColor: "#B54834", color: "#fff" }}>
                差戻す
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

const approveStyle = { padding: "6px 12px", borderRadius: 8, border: "none", backgroundColor: "#2F5D50", color: "#fff", fontSize: 12 };
const rejectStyle = { padding: "6px 12px", borderRadius: 8, border: "1px solid #B54834", backgroundColor: "#fff", color: "#B54834", fontSize: 12 };
const overlayStyle = { position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,.45)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 };
const dialogStyle = { backgroundColor: "#fff", borderRadius: 12, padding: 20, maxWidth: 360, width: "100%" };
