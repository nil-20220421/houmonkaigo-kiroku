"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase-browser";
import { toInternalEmail } from "@/lib/internal-email";

export default function LoginPage() {
  const [orgId, setOrgId] = useState("");
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    if (!/^\d{6}$/.test(orgId)) return setError("事業所IDは6桁の数字です");
    setBusy(true);
    try {
      const email = toInternalEmail(orgId, userId);
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (signInError) {
        setError("事業所ID・ユーザーID・パスワードの組み合わせが正しくありません");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: "60px auto", padding: 24 }}>
      <h1 style={{ fontSize: 20, fontWeight: 700, marginBottom: 24 }}>
        訪問介護の記録帳
      </h1>
      <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <label>
          事業所ID(6桁)
          <input
            value={orgId}
            onChange={(e) => setOrgId(e.target.value.replace(/\D/g, "").slice(0, 6))}
            inputMode="numeric"
            style={inputStyle}
          />
        </label>
        <label>
          ユーザーID
          <input value={userId} onChange={(e) => setUserId(e.target.value)} style={inputStyle} />
        </label>
        <label>
          パスワード
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={inputStyle}
          />
        </label>
        {error && <p style={{ color: "#B54834", fontSize: 13 }}>{error}</p>}
        <button type="submit" disabled={busy} style={buttonStyle}>
          {busy ? "確認中…" : "ログイン"}
        </button>
      </form>
      <p style={{ marginTop: 16, fontSize: 13 }}>
        はじめての方は <a href="/register">新規事業所登録</a>
      </p>
    </div>
  );
}

const inputStyle = {
  display: "block",
  width: "100%",
  padding: "8px 10px",
  marginTop: 4,
  border: "1px solid #DDD8CC",
  borderRadius: 8,
};
const buttonStyle = {
  padding: "10px",
  backgroundColor: "#2F5D50",
  color: "#fff",
  border: "none",
  borderRadius: 8,
  fontWeight: 700,
  cursor: "pointer",
};
