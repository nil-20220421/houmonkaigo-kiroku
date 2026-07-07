"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase-browser";

export default function VehicleForm() {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [vehicle, setVehicle] = useState("");
  const [startKm, setStartKm] = useState("");
  const [endKm, setEndKm] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const fetchLastValue = async () => {
    const { data } = await supabase
      .from("vehicle_log")
      .select("end_km")
      .eq("vehicle", vehicle)
      .not("end_km", "is", null)
      .order("date", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (data) setStartKm(String(data.end_km));
    else setError("前回値が見つかりませんでした");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!startKm || !endKm) return setError("開始・終了の走行距離は必須です");
    setBusy(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      const { data: account } = await supabase.from("accounts").select("org_id, name").eq("id", user.id).single();
      const { error: insertErr } = await supabase.from("vehicle_log").insert({
        org_id: account.org_id,
        date,
        driver: account.name,
        vehicle,
        start_km: Number(startKm),
        end_km: Number(endKm),
        note,
      });
      if (insertErr) return setError(`保存に失敗しました(${insertErr.message})`);
      setStartKm("");
      setEndKm("");
      setNote("");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ border: "1px solid #E7E2D6", borderRadius: 10, padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
      <p style={{ fontWeight: 700, fontSize: 14 }}>運行を記録する</p>
      <label>
        日付
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={inputStyle} />
      </label>
      <label>
        車両名
        <input value={vehicle} onChange={(e) => setVehicle(e.target.value)} placeholder="例: 軽1号車" style={inputStyle} />
      </label>
      <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
        <label style={{ flex: 1 }}>
          開始時 総走行距離(km)
          <input type="number" value={startKm} onChange={(e) => setStartKm(e.target.value)} style={inputStyle} />
        </label>
        <button type="button" onClick={fetchLastValue} style={{ ...buttonStyle, backgroundColor: "#fff", color: "#2F5D50", border: "1px solid #DDD8CC", height: 38 }}>
          前回値
        </button>
      </div>
      <label>
        終了時 総走行距離(km)
        <input type="number" value={endKm} onChange={(e) => setEndKm(e.target.value)} style={inputStyle} />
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
