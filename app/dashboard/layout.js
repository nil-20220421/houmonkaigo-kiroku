import { createClient } from "@/lib/supabase-server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { RECORD_TYPES } from "@/lib/record-types";
import NotificationBell from "@/components/NotificationBell";

export default async function DashboardLayout({ children }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: account } = await supabase
    .from("accounts")
    .select("*, organizations(name, org_id)")
    .eq("id", user.id)
    .single();

  return (
    <div style={{ maxWidth: 960, margin: "0 auto", padding: 20, fontFamily: "sans-serif" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, flexWrap: "wrap", gap: 8 }}>
        <div>
          <p style={{ fontSize: 12, color: "#9B9587" }}>{account?.organizations?.name}</p>
          <p style={{ fontWeight: 700 }}>
            {account?.name} {account?.is_admin && <span style={{ color: "#2F5D50", fontSize: 12 }}>(管理者)</span>}
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <NotificationBell myName={account?.name} isAdmin={account?.is_admin} />
        <nav style={{ display: "flex", gap: 10, fontSize: 13, flexWrap: "wrap" }}>
          <Link href="/dashboard">ホーム</Link>
          <Link href="/dashboard/training">社内研修</Link>
          <Link href="/dashboard/vehicle">車両</Link>
          <Link href="/dashboard/health">健康診断</Link>
          <Link href="/dashboard/leave">休暇申請</Link>
          {account?.is_admin && <Link href="/dashboard/settings">名簿・設定</Link>}
        </nav>
        </div>
      </header>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 20, paddingBottom: 12, borderBottom: "1px solid #E7E2D6" }}>
        {RECORD_TYPES.map((t) => (
          <Link
            key={t.id}
            href={`/dashboard/records/${t.id}`}
            style={{ fontSize: 12, padding: "4px 10px", backgroundColor: "#EFEAE0", borderRadius: 999, color: "#5B564C" }}
          >
            {t.label}
          </Link>
        ))}
      </div>
      {children}
    </div>
  );
}
