"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase-browser";

export default function LeaveForm() {
  const [kind, setKind] = useState("有給休暇");
  const [start, setStart] = useState(new Date().toISOString().slice(0, 10));
  const [end, setEnd] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      const { data: account } = await supabase.from("accounts").select("org_id, name").eq("id", user.id).single();
      const { error: insertErr } = await supabase.from("leave_log").insert({
        org_id: account.org_id,
        name: account.name,
        kind,
        start_date: start,
        end_date: end || start,
        reason,
        status: "pending",
      });
      if (insertErr) return setError(`申請に失敗しました(${insertErr.message})`);
      setReason("");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ border: "1px solid #E7E2D6", borderRadius: 10, padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
      <p style={{ fontWeight: 700, fontSize: 14 }}>休暇を申請する</p>
      <label>
        種別
        <select value={kind} onChange={(e) => setKind(e.target.value)} style={inputStyle}>
          <option>有給休暇</option>
          <option>忌引き休暇</option>
          <option>欠勤</option>
        </select>
      </label>
      <label>
        開始日
        <input type="date" value={start} onChange={(e) => setStart(e.target.value)} style={inputStyle} />
      </label>
      <label>
        終了日(1日のみなら空欄)
        <input type="date" value={end} onChange={(e) => setEnd(e.target.value)} style={inputStyle} />
      </label>
      <label>
        理由・備考
        <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={2} style={inputStyle} />
      </label>
      {error && <p style={{ color: "#B54834", fontSize: 13 }}>{error}</p>}
      <button type="submit" disabled={busy} style={buttonStyle}>
        {busy ? "送信中…" : "申請する"}
      </button>
    </form>
  );
}

const inputStyle = { display: "block", width: "100%", padding: "8px 10px", marginTop: 4, border: "1px solid #DDD8CC", borderRadius: 8, boxSizing: "border-box" };
const buttonStyle = { padding: "10px", backgroundColor: "#2F5D50", color: "#fff", border: "none", borderRadius: 8, fontWeight: 700, cursor: "pointer" };
