import { createClient } from "@/lib/supabase-server";
import { getRecordType } from "@/lib/record-types";
import { notFound } from "next/navigation";
import Link from "next/link";

export default async function RecordListPage({ params }) {
  const type = getRecordType(params.type);
  if (!type) notFound();

  const supabase = createClient();
  const { data: records, error } = await supabase
    .from("records")
    .select("id, title, sort_key")
    .eq("type", type.id)
    .order("sort_key", { ascending: false });

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
        <h1 style={{ fontSize: 18, fontWeight: 700 }}>{type.label}</h1>
        <Link
          href={`/dashboard/records/${type.id}/new`}
          style={{ padding: "8px 14px", backgroundColor: "#2F5D50", color: "#fff", borderRadius: 8, fontSize: 13 }}
        >
          + 新規作成
        </Link>
      </div>
      {error && <p style={{ color: "#B54834" }}>読み込みに失敗しました: {error.message}</p>}
      <ul style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {(records || []).map((r) => (
          <li key={r.id} style={{ border: "1px solid #E7E2D6", borderRadius: 10, padding: 12 }}>
            <Link href={`/dashboard/records/${type.id}/${r.id}`}>
              <p style={{ fontWeight: 700, fontSize: 14 }}>{r.title}</p>
              <p style={{ fontSize: 12, color: "#9B9587" }}>{r.sort_key}</p>
            </Link>
          </li>
        ))}
        {records && records.length === 0 && <p style={{ fontSize: 13, color: "#9B9587" }}>まだ記録がありません。</p>}
      </ul>
    </div>
  );
}
