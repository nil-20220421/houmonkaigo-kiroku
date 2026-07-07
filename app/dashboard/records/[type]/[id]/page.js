import { createClient } from "@/lib/supabase-server";
import { getRecordType } from "@/lib/record-types";
import { notFound } from "next/navigation";
import DetailActions from "../DetailActions";
import PdfButton from "@/components/PdfButton";

export default async function RecordDetailPage({ params }) {
  const type = getRecordType(params.type);
  if (!type) notFound();

  const supabase = createClient();
  const { data: record } = await supabase.from("records").select("*").eq("id", params.id).single();
  if (!record) notFound();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: account } = await supabase.from("accounts").select("name, is_admin").eq("id", user.id).single();

  const d = record.data || {};

  return (
    <div style={{ maxWidth: 600 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
        <div>
          <h1 style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>{record.title}</h1>
          <p style={{ fontSize: 12, color: "#9B9587", marginBottom: 16 }}>{record.sort_key}</p>
        </div>
        <PdfButton fileName={`${record.title}_${record.sort_key || ""}`} />
      </div>

      <div id="print-area" style={{ border: "1px solid #E7E2D6", borderRadius: 10, padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
        <p style={{ fontSize: 15, fontWeight: 700, textAlign: "center", borderBottom: "2px solid #24312C", paddingBottom: 8 }}>{record.title}</p>
        {type.fields.map((f) => (
          <div key={f.key}>
            <p style={{ fontSize: 11, color: "#9B9587", fontWeight: 700 }}>{f.label}</p>
            <p style={{ fontSize: 14, whiteSpace: "pre-wrap" }}>{d[f.key] || "—"}</p>
          </div>
        ))}
      </div>

      <p style={{ fontSize: 12, color: "#9B9587", marginTop: 12 }}>
        確認済み: {(record.read_by || []).join("、") || "なし"}
      </p>

      {record.history && record.history.length > 0 && account.is_admin && (
        <div style={{ marginTop: 16 }}>
          <p style={{ fontSize: 11, color: "#9B9587", fontWeight: 700, marginBottom: 4 }}>変更履歴(管理者のみ表示)</p>
          <ul style={{ fontSize: 12, color: "#9B9587" }}>
            {record.history.slice().reverse().map((h, i) => (
              <li key={i}>
                {new Date(h.at).toLocaleString("ja-JP")} {h.by} が編集
              </li>
            ))}
          </ul>
        </div>
      )}

      <DetailActions typeId={type.id} recordId={record.id} isAdmin={account.is_admin} myName={account.name} readBy={record.read_by || []} />
    </div>
  );
}
