import { createClient } from "@/lib/supabase-server";
import Link from "next/link";

export default async function DashboardHome() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: account } = await supabase.from("accounts").select("name").eq("id", user.id).single();

  return (
    <div>
      <h1 style={{ fontSize: 20, fontWeight: 700, marginBottom: 4 }}>こんにちは、{account?.name}さん</h1>
      <p style={{ fontSize: 13, color: "#9B9587", marginBottom: 20 }}>記録を選んでください</p>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <HomeCard href="/dashboard/training" title="社内研修" desc="毎月1テーマ・全36回を3年で一巡" />
        <HomeCard href="/dashboard/vehicle" title="車両運行記録" desc="日付・運転者・走行距離を記録" />
        <HomeCard href="/dashboard/records/meeting" title="書類・議事録" desc="会議録・ヒヤリハット・事故報告など10種類" />
        <HomeCard href="/dashboard/health" title="健康診断" desc="年1回(夜勤者は年2回)の受診を記録" />
        <HomeCard href="/dashboard/leave" title="休暇申請" desc="有給・忌引き・欠勤の申請と確認" />
      </div>
    </div>
  );
}

function HomeCard({ href, title, desc }) {
  return (
    <Link href={href} style={{ display: "block", border: "1px solid #E7E2D6", borderRadius: 12, padding: 16 }}>
      <p style={{ fontWeight: 700, fontSize: 15 }}>{title}</p>
      <p style={{ fontSize: 12, color: "#9B9587", marginTop: 2 }}>{desc}</p>
    </Link>
  );
}
