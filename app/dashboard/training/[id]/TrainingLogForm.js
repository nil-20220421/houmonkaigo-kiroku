"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase-browser";

export default function TrainingLogForm({ topicId }) {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const supabase = createClient();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!note.trim()) return setError("感想を入力してください");
    setBusy(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      const { data: account } = await supabase.from("accounts").select("org_id, name").eq("id", user.id).single();
      const { error: insertErr } = await supabase.from("training_log").insert({
        org_id: account.org_id,
        tid: topicId,
        name: account.name,
        date,
        note,
      });
      if (insertErr) return setError(`保存に失敗しました(${insertErr.message})`);
      setNote("");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ border: "1px solid #E7E2D6", borderRadius: 10, padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
      <p style={{ fontWeight: 700, fontSize: 14 }}>受講を記録する</p>
      <label>
        受講日
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={inputStyle} />
      </label>
      <label>
        感想
        <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} style={inputStyle} />
      </label>
      {error && <p style={{ color: "#B54834", fontSize: 13 }}>{error}</p>}
      <button type="submit" disabled={busy} style={buttonStyle}>
        {busy ? "保存中…" : "記録する"}
      </button>
    </form>
  );
}

const inputStyle = { display: "block", width: "100%", padding: "8px 10px", marginTop: 4, border: "1px solid #DDD8CC", borderRadius: 8, boxSizing: "border-box" };
const buttonStyle = { padding: "10px", backgroundColor: "#2F5D50", color: "#fff", border: "none", borderRadius: 8, fontWeight: 700, cursor: "pointer" };
