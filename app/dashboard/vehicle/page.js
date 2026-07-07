import { createClient } from "@/lib/supabase-server";
import VehicleForm from "./VehicleForm";
import PdfButton from "@/components/PdfButton";

export default async function VehiclePage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: account } = await supabase.from("accounts").select("name, is_admin").eq("id", user.id).single();

  const month = new Date().toISOString().slice(0, 7);
  const query = supabase
    .from("vehicle_log")
    .select("*")
    .gte("date", `${month}-01`)
    .lte("date", `${month}-31`)
    .order("date", { ascending: false });
  const { data: rows } = account.is_admin ? await query : await query.eq("driver", account.name);

  const total = (rows || []).reduce((s, r) => s + (r.end_km && r.start_km ? r.end_km - r.start_km : 0), 0);

  return (
    <div style={{ maxWidth: 600 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1 style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>車両運行記録</h1>
        <PdfButton fileName={`車両運行記録_${month}`} />
      </div>
      <p style={{ fontSize: 12, color: "#9B9587", marginBottom: 16 }}>
        {month} ・ {(rows || []).length}件 ・ 合計 {total.toLocaleString()} km
        {!account.is_admin && "(自分の記録のみ表示)"}
      </p>

      <VehicleForm />

      <ul id="print-area" style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 20, listStyle: "none", padding: 0 }}>
        {(rows || []).map((r) => (
          <li key={r.id} style={{ border: "1px solid #E7E2D6", borderRadius: 8, padding: 10, fontSize: 13 }}>
            <p style={{ fontWeight: 600 }}>
              {r.date} ・ {r.driver} ・ {r.vehicle || "車両未指定"}
            </p>
            <p style={{ fontSize: 12, color: "#9B9587" }}>
              {r.start_km} → {r.end_km} km(走行 {r.end_km && r.start_km ? r.end_km - r.start_km : "—"} km)
            </p>
            {r.note && <p style={{ fontSize: 12, marginTop: 4 }}>{r.note}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}
