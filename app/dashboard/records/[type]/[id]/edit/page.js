"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase-browser";
import { getRecordType } from "@/lib/record-types";
import RecordField from "../../RecordField";

export default function EditRecordPage({ params }) {
  const type = getRecordType(params.type);
  const [data, setData] = useState(null);
  const [original, setOriginal] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    supabase
      .from("records")
      .select("*")
      .eq("id", params.id)
      .single()
      .then(({ data: rec }) => {
        if (rec) {
          setData(rec.data || {});
          setOriginal(rec);
        }
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id]);

  if (!type) return <p>不明な書類の種類です。</p>;
  if (!data) return <p style={{ fontSize: 13, color: "#9B9587" }}>読み込み中…</p>;

  const handleChange = (key, value) => setData((d) => ({ ...d, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      const { data: account } = await supabase.from("accounts").select("name").eq("id", user.id).single();

      // 編集前の内容を履歴に保管(直近10件)
      const history = [...(original.history || []).slice(-9), { by: account.name, at: new Date().toISOString(), prevData: original.data }];

      const { error: updateErr } = await supabase
        .from("records")
        .update({
          data,
          title: type.titleFn(data),
          sort_key: data[type.primaryField] || "",
          history,
          updated_at: new Date().toISOString(),
        })
        .eq("id", params.id);
      if (updateErr) return setError(`更新に失敗しました(${updateErr.message})`);
      router.push(`/dashboard/records/${type.id}/${params.id}`);
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ maxWidth: 520 }}>
      <h1 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>{type.label}を編集</h1>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {type.fields.map((f) => (
          <RecordField key={f.key} field={f} value={data[f.key]} onChange={handleChange} />
        ))}
        {error && <p style={{ color: "#B54834", fontSize: 13 }}>{error}</p>}
        <button type="submit" disabled={busy} style={buttonStyle}>
          {busy ? "保存中…" : "更新する"}
        </button>
      </form>
    </div>
  );
}

const buttonStyle = {
  padding: "10px",
  backgroundColor: "#2F5D50",
  color: "#fff",
  border: "none",
  borderRadius: 8,
  fontWeight: 700,
  cursor: "pointer",
};
