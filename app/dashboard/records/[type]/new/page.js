"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase-browser";
import { getRecordType } from "@/lib/record-types";
import RecordField from "../RecordField";

export default function NewRecordPage({ params }) {
  const type = getRecordType(params.type);
  const [data, setData] = useState({});
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  if (!type) return <p>不明な書類の種類です。</p>;

  const handleChange = (key, value) => setData((d) => ({ ...d, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const errs = {};
    type.fields.forEach((f) => {
      if (f.required && !String(data[f.key] || "").trim()) errs[f.key] = true;
    });
    setErrors(errs);
    if (Object.keys(errs).length > 0) return setError("必須項目を入力してください");

    setBusy(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      const { data: account } = await supabase.from("accounts").select("org_id, name").eq("id", user.id).single();

      const { error: insertErr } = await supabase.from("records").insert({
        org_id: account.org_id,
        type: type.id,
        title: type.titleFn(data),
        sort_key: data[type.primaryField] || "",
        data,
        created_by: account.name,
        read_by: [account.name],
      });
      if (insertErr) return setError(`保存に失敗しました(${insertErr.message})`);
      router.push(`/dashboard/records/${type.id}`);
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ maxWidth: 520 }}>
      <h1 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>{type.label}を新規作成</h1>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {type.fields.map((f) => (
          <RecordField key={f.key} field={f} value={data[f.key]} onChange={handleChange} />
        ))}
        {error && <p style={{ color: "#B54834", fontSize: 13 }}>{error}</p>}
        <button type="submit" disabled={busy} style={buttonStyle}>
          {busy ? "保存中…" : "保存する"}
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
