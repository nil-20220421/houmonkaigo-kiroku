"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase-browser";

// 名簿(利用者・サ責・スタッフ)の選択肢が必要な項目の場合、Supabaseから取得します。
// RLSにより自分の事業所の名簿だけが返るので、org_idの指定は不要です。
export default function RecordField({ field, value, onChange }) {
  const [options, setOptions] = useState(null);
  const supabase = createClient();

  useEffect(() => {
    const kindMap = { client: "client", sekinin: "sekinin", person: "staff" };
    const kind = kindMap[field.type];
    if (!kind) return;
    supabase
      .from("roster_items")
      .select("name")
      .eq("kind", kind)
      .then(({ data }) => setOptions((data || []).map((r) => r.name)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [field.type]);

  const label = (
    <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 4 }}>
      {field.label} {field.required && <span style={{ color: "#B54834" }}>*</span>}
    </label>
  );

  if (field.type === "textarea") {
    return (
      <div>
        {label}
        <textarea value={value || ""} onChange={(e) => onChange(field.key, e.target.value)} rows={3} style={inputStyle} />
      </div>
    );
  }
  if (field.type === "date") {
    return (
      <div>
        {label}
        <input type="date" value={value || ""} onChange={(e) => onChange(field.key, e.target.value)} style={inputStyle} />
      </div>
    );
  }
  if (field.type === "select") {
    return (
      <div>
        {label}
        <select value={value || ""} onChange={(e) => onChange(field.key, e.target.value)} style={inputStyle}>
          <option value="">選択してください</option>
          {(field.options || []).map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      </div>
    );
  }
  if (["client", "sekinin", "person"].includes(field.type)) {
    return (
      <div>
        {label}
        <select value={value || ""} onChange={(e) => onChange(field.key, e.target.value)} style={inputStyle}>
          <option value="">選択してください</option>
          {(options || []).map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
        {options && options.length === 0 && (
          <p style={{ fontSize: 11, color: "#B5792E", marginTop: 2 }}>
            候補がありません。管理者が「名簿・設定」で登録できます。
          </p>
        )}
      </div>
    );
  }
  return (
    <div>
      {label}
      <input value={value || ""} onChange={(e) => onChange(field.key, e.target.value)} style={inputStyle} />
    </div>
  );
}

const inputStyle = {
  display: "block",
  width: "100%",
  padding: "8px 10px",
  border: "1px solid #DDD8CC",
  borderRadius: 8,
  boxSizing: "border-box",
};
