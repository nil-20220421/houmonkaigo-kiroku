import { createClient } from "@/lib/supabase-server";
import { TRAININGS } from "@/lib/trainings";
import { notFound } from "next/navigation";
import TrainingLogForm from "./TrainingLogForm";
import PdfButton from "@/components/PdfButton";

export default async function TrainingDetailPage({ params }) {
  const topic = TRAININGS.find((t) => t.id === params.id);
  if (!topic) notFound();

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: account } = await supabase.from("accounts").select("name, is_admin").eq("id", user.id).single();

  const query = supabase.from("training_log").select("*").eq("tid", topic.id).order("date", { ascending: false });
  const { data: logs } = account.is_admin ? await query : await query.eq("name", account.name);

  return (
    <div style={{ maxWidth: 560 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
        <h1 style={{ fontSize: 18, fontWeight: 700 }}>{topic.title}</h1>
        <PdfButton fileName={`第${topic.no}回_${topic.title}`} />
      </div>
      <div id="print-area">
        <p style={{ fontSize: 13, marginTop: 8, marginBottom: 16, whiteSpace: "pre-wrap" }}>{topic.body}</p>
      </div>

      <TrainingLogForm topicId={topic.id} />

      <h2 style={{ fontSize: 14, fontWeight: 700, marginTop: 24, marginBottom: 8 }}>
        {account.is_admin ? "受講記録" : "自分の受講記録"}({(logs || []).length}件)
      </h2>
      <ul style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {(logs || []).map((l) => (
          <li key={l.id} style={{ border: "1px solid #E7E2D6", borderRadius: 8, padding: 10, fontSize: 13 }}>
            <p style={{ fontWeight: 600 }}>
              {l.name} ・ {l.date}
            </p>
            {l.note && <p style={{ fontSize: 12, marginTop: 4, whiteSpace: "pre-wrap" }}>{l.note}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}
