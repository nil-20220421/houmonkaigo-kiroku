import { createClient } from "@/lib/supabase-server";
import { TRAININGS, currentTopic, topicMonthNo } from "@/lib/trainings";
import Link from "next/link";

export default async function TrainingListPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: account } = await supabase.from("accounts").select("name, is_admin").eq("id", user.id).single();
  const { data: log } = await supabase.from("training_log").select("*");

  const topic = currentTopic();
  const thisMonth = new Date().toISOString().slice(0, 7);
  const myDoneThisMonth = (log || []).some(
    (l) => l.tid === topic.id && l.name === account.name && l.date.slice(0, 7) === thisMonth
  );

  return (
    <div>
      <h1 style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>社内研修</h1>
      <p style={{ fontSize: 12, color: "#9B9587", marginBottom: 16 }}>毎月1テーマ・全{TRAININGS.length}回を3年で一巡します</p>

      <div style={{ border: "1px solid #E7E2D6", borderRadius: 10, padding: 16, marginBottom: 20 }}>
        <p style={{ fontSize: 12, color: "#9B9587" }}>今月のテーマ</p>
        <p style={{ fontWeight: 700, fontSize: 16 }}>{topic.title}</p>
        <p style={{ fontSize: 13, marginTop: 8 }}>{topic.body}</p>
        <p style={{ fontSize: 12, marginTop: 8, color: myDoneThisMonth ? "#2F5D50" : "#B5792E" }}>
          {myDoneThisMonth ? "受講済み ✓" : "未受講です"}
        </p>
        {!myDoneThisMonth && (
          <Link
            href={`/dashboard/training/${topic.id}`}
            style={{ display: "inline-block", marginTop: 8, padding: "8px 14px", backgroundColor: "#2F5D50", color: "#fff", borderRadius: 8, fontSize: 13 }}
          >
            受講を記録する
          </Link>
        )}
      </div>

      <h2 style={{ fontSize: 14, fontWeight: 700, marginBottom: 8 }}>全テーマ一覧</h2>
      <ul style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {TRAININGS.map((t, i) => {
          const myCount = (log || []).filter((l) => l.tid === t.id && l.name === account.name).length;
          return (
            <li key={t.id} style={{ border: "1px solid #E7E2D6", borderRadius: 8, padding: 10 }}>
              <Link href={`/dashboard/training/${t.id}`}>
                <p style={{ fontSize: 13, fontWeight: 600 }}>
                  第{t.no}回({topicMonthNo(i)}月) {t.title}
                </p>
                <p style={{ fontSize: 11, color: "#9B9587" }}>
                  {account.is_admin ? "受講記録あり" : myCount > 0 ? `自分の受講 ${myCount}回` : "未受講"}
                </p>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
