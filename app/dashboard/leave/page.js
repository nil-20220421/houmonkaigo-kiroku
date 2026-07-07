import { createClient } from "@/lib/supabase-server";
import LeaveForm from "./LeaveForm";
import LeaveAdminList from "./LeaveAdminList";
import PdfButton from "@/components/PdfButton";

export default async function LeavePage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: account } = await supabase.from("accounts").select("name, is_admin").eq("id", user.id).single();

  const { data: mine } = await supabase
    .from("leave_log")
    .select("*")
    .eq("name", account.name)
    .order("created_at", { ascending: false });

  let allPending = [];
  if (account.is_admin) {
    const { data } = await supabase.from("leave_log").select("*").eq("status", "pending").order("created_at", { ascending: true });
    allPending = data || [];
  }

  return (
    <div style={{ maxWidth: 600 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h1 style={{ fontSize: 18, fontWeight: 700 }}>休暇申請</h1>
        <PdfButton fileName="休暇申請一覧" />
      </div>

      <LeaveForm />

      <h2 style={{ fontSize: 14, fontWeight: 700, marginTop: 24, marginBottom: 8 }}>自分の申請履歴</h2>
      <ul id="print-area" style={{ display: "flex", flexDirection: "column", gap: 8, listStyle: "none", padding: 0 }}>
        {(mine || []).map((l) => (
          <li key={l.id} style={{ border: "1px solid #E7E2D6", borderRadius: 8, padding: 10, fontSize: 13 }}>
            <p style={{ fontWeight: 600 }}>
              {l.kind} ・ {l.start_date}
              {l.end_date && l.end_date !== l.start_date ? `〜${l.end_date}` : ""}
            </p>
            <p style={{ fontSize: 12, color: statusColor(l.status) }}>{statusLabel(l.status)}</p>
            {l.status === "rejected" && l.decide_note && (
              <p style={{ fontSize: 12, color: "#B54834", marginTop: 4 }}>差戻し理由: {l.decide_note}</p>
            )}
          </li>
        ))}
        {mine && mine.length === 0 && <p style={{ fontSize: 13, color: "#9B9587" }}>申請履歴はありません。</p>}
      </ul>

      {account.is_admin && (
        <>
          <h2 style={{ fontSize: 14, fontWeight: 700, marginTop: 32, marginBottom: 8 }}>
            承認待ち({allPending.length}件)
          </h2>
          <LeaveAdminList items={allPending} />
        </>
      )}
    </div>
  );
}

function statusLabel(s) {
  return { pending: "承認待ち", approved: "承認済み", rejected: "差戻し" }[s] || s;
}
function statusColor(s) {
  return { pending: "#B5792E", approved: "#2F5D50", rejected: "#B54834" }[s] || "#9B9587";
}
