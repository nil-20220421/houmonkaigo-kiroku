"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase-browser";

export default function RegisterPage() {
  const [mode, setMode] = useState("neworg"); // "neworg" | "staff"
  const [orgStep, setOrgStep] = useState(1);
  const [email, setEmail] = useState("");
  const [orgName, setOrgName] = useState("");
  const [adminName, setAdminName] = useState("");
  const [orgIdInput, setOrgIdInput] = useState("");
  const [name, setName] = useState("");
  const [userId, setUserId] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState(null);
  const router = useRouter();
  const supabase = createClient();

  const loginAfterCreate = async (orgId, uid) => {
    // 内部メール方式でそのままログインさせる(登録直後の体験を良くするため)
    const { toInternalEmail } = await import("@/lib/internal-email");
    await supabase.auth.signInWithPassword({
      email: toInternalEmail(orgId, uid),
      password: pw,
    });
    router.push("/dashboard");
    router.refresh();
  };

  const handleOrgSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (orgStep === 1) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError("メールアドレスの形式が正しくありません");
      if (pw.length < 8) return setError("パスワードは8文字以上にしてください");
      if (pw !== pw2) return setError("確認用パスワードが一致しません");
      setOrgStep(2);
      return;
    }
    if (!orgName.trim() || !adminName.trim() || !userId.trim()) return setError("すべて入力してください");
    setBusy(true);
    try {
      const res = await fetch("/api/register-org", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: pw, orgName, adminName, userId }),
      });
      const json = await res.json();
      if (!res.ok) return setError(json.error || "登録に失敗しました");
      setCreated({ orgId: json.orgId, userId });
    } finally {
      setBusy(false);
    }
  };

  const handleStaffSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!orgIdInput.trim() || !name.trim() || !userId.trim()) return setError("すべて入力してください");
    if (pw.length < 8) return setError("パスワードは8文字以上にしてください");
    if (pw !== pw2) return setError("確認用パスワードが一致しません");
    setBusy(true);
    try {
      const res = await fetch("/api/register-staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orgId: orgIdInput, userId, name, password: pw }),
      });
      const json = await res.json();
      if (!res.ok) return setError(json.error || "登録に失敗しました");
      await loginAfterCreate(orgIdInput, userId);
    } finally {
      setBusy(false);
    }
  };

  if (created) {
    return (
      <div style={{ maxWidth: 400, margin: "60px auto", padding: 24, textAlign: "center" }}>
        <p style={{ fontWeight: 700, marginBottom: 8 }}>事業所の登録が完了しました</p>
        <p style={{ fontSize: 13, color: "#9B9587", marginBottom: 8 }}>事業所ID</p>
        <p style={{ fontSize: 32, fontWeight: 700, letterSpacing: 4 }}>{created.orgId}</p>
        <p style={{ fontSize: 12, color: "#B5792E", marginTop: 12 }}>
          このIDは従業員の登録・ログインに必要です。必ず控えてください。
        </p>
        <button
          onClick={() => loginAfterCreate(created.orgId, created.userId)}
          style={{ marginTop: 20, padding: "10px 20px", backgroundColor: "#2F5D50", color: "#fff", border: "none", borderRadius: 8 }}
        >
          はじめる
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 420, margin: "40px auto", padding: 24 }}>
      <div style={{ display: "flex", marginBottom: 20 }}>
        <button onClick={() => setMode("neworg")} style={tabStyle(mode === "neworg")}>
          新規事業所登録
        </button>
        <button onClick={() => setMode("staff")} style={tabStyle(mode === "staff")}>
          スタッフ登録
        </button>
      </div>

      {mode === "neworg" ? (
        <form onSubmit={handleOrgSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <p style={{ fontSize: 13, color: "#9B9587" }}>ステップ {orgStep}/2</p>
          {orgStep === 1 ? (
            <>
              <label>
                メールアドレス(ご契約・プラン管理用)
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} style={inputStyle} />
              </label>
              <label>
                パスワード(8文字以上)
                <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} style={inputStyle} />
              </label>
              <label>
                パスワード(確認)
                <input type="password" value={pw2} onChange={(e) => setPw2(e.target.value)} style={inputStyle} />
              </label>
            </>
          ) : (
            <>
              <label>
                事業所名
                <input value={orgName} onChange={(e) => setOrgName(e.target.value)} style={inputStyle} />
              </label>
              <label>
                管理者の氏名
                <input value={adminName} onChange={(e) => setAdminName(e.target.value)} style={inputStyle} />
              </label>
              <label>
                管理者のユーザーID
                <input value={userId} onChange={(e) => setUserId(e.target.value)} style={inputStyle} />
              </label>
            </>
          )}
          {error && <p style={{ color: "#B54834", fontSize: 13 }}>{error}</p>}
          <button type="submit" disabled={busy} style={buttonStyle}>
            {busy ? "登録中…" : orgStep === 1 ? "次へ" : "事業所を登録する"}
          </button>
        </form>
      ) : (
        <form onSubmit={handleStaffSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <label>
            事業所ID(6桁)
            <input
              value={orgIdInput}
              onChange={(e) => setOrgIdInput(e.target.value.replace(/\D/g, "").slice(0, 6))}
              style={inputStyle}
            />
          </label>
          <label>
            氏名
            <input value={name} onChange={(e) => setName(e.target.value)} style={inputStyle} />
          </label>
          <label>
            ユーザーID
            <input value={userId} onChange={(e) => setUserId(e.target.value)} style={inputStyle} />
          </label>
          <label>
            パスワード(8文字以上)
            <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} style={inputStyle} />
          </label>
          <label>
            パスワード(確認)
            <input type="password" value={pw2} onChange={(e) => setPw2(e.target.value)} style={inputStyle} />
          </label>
          {error && <p style={{ color: "#B54834", fontSize: 13 }}>{error}</p>}
          <button type="submit" disabled={busy} style={buttonStyle}>
            {busy ? "登録中…" : "登録してはじめる"}
          </button>
        </form>
      )}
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
const tabStyle = (active) => ({
  flex: 1,
  padding: "10px",
  border: "none",
  borderBottom: active ? "2px solid #2F5D50" : "2px solid #DDD8CC",
  backgroundColor: "transparent",
  fontWeight: active ? 700 : 400,
  cursor: "pointer",
});
