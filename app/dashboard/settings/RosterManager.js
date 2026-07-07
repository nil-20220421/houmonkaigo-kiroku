"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase-browser";

const KINDS = [
  { key: "client", label: "利用者名簿", placeholder: "例: 山田 H様(イニシャル推奨)" },
  { key: "sekinin", label: "サービス提供責任者名簿", placeholder: "例: 介護 太郎" },
  { key: "staff", label: "スタッフ名簿(アカウントを持たない人)", placeholder: "例: 介護 花子" },
  { key: "vehicle", label: "車両名簿", placeholder: "例: 軽1号車" },
];

export default function RosterManager({ roster }) {
  const router = useRouter();
  const supabase = createClient();

  const add = async (kind, name) => {
    if (!name.trim()) return;
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const { data: account } = await supabase.from("accounts").select("org_id").eq("id", user.id).single();
    await supabase.from("roster_items").insert({ org_id: account.org_id, kind, name: name.trim() });
    router.refresh();
  };

  const remove = async (id) => {
    await supabase.from("roster_items").delete().eq("id", id);
    router.refresh();
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {KINDS.map((k) => (
        <RosterCard
          key={k.key}
          label={k.label}
          placeholder={k.placeholder}
          items={roster.filter((r) => r.kind === k.key)}
          onAdd={(name) => add(k.key, name)}
          onRemove={remove}
        />
      ))}
    </div>
  );
}

function RosterCard({ label, placeholder, items, onAdd, onRemove }) {
  const [value, setValue] = useState("");
  return (
    <div style={{ border: "1px solid #E7E2D6", borderRadius: 10, padding: 16 }}>
      <p style={{ fontWeight: 700, fontSize: 14, marginBottom: 8 }}>{label}</p>
      <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              onAdd(value);
              setValue("");
            }
          }}
          placeholder={placeholder}
          style={{ flex: 1, padding: "8px 10px", border: "1px solid #DDD8CC", borderRadius: 8 }}
        />
        <button
          onClick={() => {
            onAdd(value);
            setValue("");
          }}
          style={{ padding: "0 16px", backgroundColor: "#2F5D50", color: "#fff", border: "none", borderRadius: 8 }}
        >
          追加
        </button>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {items.map((it) => (
          <span key={it.id} style={{ backgroundColor: "#F5F3EE", padding: "4px 10px", borderRadius: 999, fontSize: 12 }}>
            {it.name} <button onClick={() => onRemove(it.id)} style={{ border: "none", background: "none", cursor: "pointer", marginLeft: 4 }}>×</button>
          </span>
        ))}
        {items.length === 0 && <p style={{ fontSize: 12, color: "#9B9587" }}>まだ登録がありません</p>}
      </div>
    </div>
  );
}
