"use client";
import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase-browser";

// ============================================================
// ベル通知(Supabase Realtime版)
// アーティファクト版の「60秒ごとのポーリング」を置き換えるものです。
// データベースの変更が発生した瞬間にプッシュされるため、
// 通信量が大幅に少なく、反映も即時です。
//
// 購読しているイベント:
//   - leave_log INSERT … 管理者に「新しい休暇申請」を通知
//   - leave_log UPDATE … 申請者本人に「承認/差戻し」を通知
//   - records INSERT   … 全員に「新しい書類(要確認)」を通知
//
// 注意: RealtimeにもRLSが適用されるため、自分の事業所以外のイベントは届きません。
// 事前に supabase/realtime.sql の実行が必要です。
// ============================================================
export default function NotificationBell({ myName, isAdmin }) {
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const supabase = useRef(createClient()).current;

  useEffect(() => {
    const channel = supabase
      .channel("app-notifications")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "leave_log" },
        (payload) => {
          const l = payload.new;
          if (isAdmin && l.name !== myName) {
            push(`${l.name}さんから休暇申請(${l.kind})が届きました`);
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "leave_log" },
        (payload) => {
          const l = payload.new;
          if (l.name === myName && l.status !== "pending") {
            const label = l.status === "approved" ? "承認されました" : "差戻しされました";
            push(`休暇申請(${l.kind})が${label}`);
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "records" },
        (payload) => {
          const r = payload.new;
          if (r.created_by !== myName) {
            push(`新しい書類「${r.title}」が作成されました(要確認)`);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [myName, isAdmin]);

  const push = (text) => {
    setItems((prev) => [...prev.slice(-19), { id: Date.now() + Math.random(), text, at: new Date() }]);
  };

  return (
    <div style={{ position: "relative" }}>
      <button
        onClick={() => setOpen((o) => !o)}
        style={{ position: "relative", background: "none", border: "none", cursor: "pointer", fontSize: 20 }}
        aria-label="通知"
      >
        🔔
        {items.length > 0 && (
          <span
            style={{
              position: "absolute",
              top: -4,
              right: -6,
              backgroundColor: "#B54834",
              color: "#fff",
              fontSize: 10,
              fontWeight: 700,
              borderRadius: 999,
              padding: "1px 5px",
            }}
          >
            {items.length}
          </span>
        )}
      </button>
      {open && (
        <div
          style={{
            position: "absolute",
            right: 0,
            top: 30,
            width: 280,
            maxHeight: 320,
            overflowY: "auto",
            backgroundColor: "#fff",
            border: "1px solid #E7E2D6",
            borderRadius: 12,
            boxShadow: "0 8px 24px rgba(0,0,0,.12)",
            padding: 12,
            zIndex: 50,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
            <p style={{ fontSize: 13, fontWeight: 700 }}>お知らせ</p>
            {items.length > 0 && (
              <button onClick={() => setItems([])} style={{ fontSize: 11, border: "none", background: "none", color: "#9B9587", cursor: "pointer" }}>
                すべて既読にする
              </button>
            )}
          </div>
          {items.length === 0 ? (
            <p style={{ fontSize: 12, color: "#9B9587" }}>新しいお知らせはありません(ログイン中に届いたお知らせがここに表示されます)</p>
          ) : (
            <ul style={{ display: "flex", flexDirection: "column", gap: 8, listStyle: "none", padding: 0, margin: 0 }}>
              {[...items].reverse().map((n) => (
                <li key={n.id} style={{ fontSize: 12, borderBottom: "1px solid #F5F3EE", paddingBottom: 6 }}>
                  {n.text}
                  <span style={{ display: "block", fontSize: 10, color: "#9B9587" }}>
                    {n.at.toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
