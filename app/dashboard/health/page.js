import { createClient } from "@/lib/supabase-server";
import HealthForm from "./HealthForm";
import PdfButton from "@/components/PdfButton";

export default async function HealthPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: account } = await supabase.from("accounts").select("name, is_admin, night_shift").eq("id", user.id).single();

  const now = new Date();
  const fyStart = now.getMonth() + 1 >= 4 ? now.getFullYear() : now.getFullYear() - 1;
  const query = supabase
    .from("health_log")
    .select("*")
    .gte("date", `${fyStart}-04-01`)
    .lte("date", `${fyStart + 1}-03-31`)
    .order("date", { ascending: false });
  const { data: rows } = account.is_admin ? await query : await query.eq("name", account.name);

  const { data: allAccounts } = account.is_admin ? await supabase.from("accounts").select("name") : { data: [] };
  const doneNames = new Set((rows || []).map((r) => r.name));

  return (
    <div style={{ maxWidth: 600 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1 style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>健康診断</h1>
        <PdfButton fileName={`健康診断_${fyStart}年度`} />
      </div>
      <p style={{ fontSize: 12, color: "#9B9587", marginBottom: 16 }}>
        {fyStart}年度 ・ 全員年1回(夜勤者は年2回)
        {account.is_admin && allAccounts && ` ・ 受診済み ${doneNames.size}/${allAccounts.length}名`}
      </p>

      <HealthForm />

      <ul id="print-area" style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 20, listStyle: "none", padding: 0 }}>
        {(rows || []).map((r) => (
          <li key={r.id} style={{ border: "1px solid #E7E2D6", borderRadius: 8, padding: 10, fontSize: 13 }}>
            <p style={{ fontWeight: 600 }}>
              {r.name} ・ {r.date} ・ {r.kind || "定期健康診断"}
            </p>
            {r.org_name && <p style={{ fontSize: 12, color: "#9B9587" }}>{r.org_name}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}
