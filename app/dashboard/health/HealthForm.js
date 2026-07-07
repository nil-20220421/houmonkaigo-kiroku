"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase-browser";

export default function HealthForm() {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [kind, setKind] = useState("定期健康診断");
  const [orgName, setOrgName] = useState("");
  const [note, setNote] = useState("");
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
      const { error: insertErr } = await supabase.from("health_log").insert({
        org_id: account.org_id,
        name: account.name,
        date,
        kind,
        org_name: orgName,
        note,
      });
      if (insertErr) return setError(`保存に失敗しました(${insertErr.message})`);
      setOrgName("");
      setNote("");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ border: "1px solid #E7E2D6", borderRadius: 10, padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
      <p style={{ fontWeight: 700, fontSize: 14 }}>受診を記録する</p>
      <label>
        受診日
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={inputStyle} />
      </label>
      <label>
        種別
        <select value={kind} onChange={(e) => setKind(e.target.value)} style={inputStyle}>
          <option>定期健康診断</option>
          <option>雇入時健康診断</option>
          <option>その他</option>
        </select>
      </label>
      <label>
        受診機関
        <input value={orgName} onChange={(e) => setOrgName(e.target.value)} placeholder="例: ○○クリニック" style={inputStyle} />
      </label>
      <label>
        備考
        <input value={note} onChange={(e) => setNote(e.target.value)} style={inputStyle} />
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
