import { createClient } from "@/lib/supabase-server";
import { redirect } from "next/navigation";
import RosterManager from "./RosterManager";
import AccountList from "./AccountList";

export default async function SettingsPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: account } = await supabase.from("accounts").select("*, organizations(*)").eq("id", user.id).single();
  if (!account.is_admin) redirect("/dashboard");

  const { data: roster } = await supabase.from("roster_items").select("*").order("name");
  const { data: accounts } = await supabase.from("accounts").select("*").order("created_at");

  return (
    <div style={{ maxWidth: 640, display: "flex", flexDirection: "column", gap: 24 }}>
      <div>
        <h1 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>事業所情報</h1>
        <p style={{ fontSize: 13 }}>
          事業所ID: <b>{account.organizations.org_id}</b> ・ {account.organizations.name}
        </p>
      </div>

      <RosterManager roster={roster || []} />
      <AccountList accounts={accounts || []} myId={user.id} />
    </div>
  );
}
