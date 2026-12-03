import { forbidden, redirect } from "next/navigation";
import { AccountControl } from "@/components/shodim/account-control";
import { AdminPanel } from "@/components/shodim/admin-panel";
import { currentUser } from "@/lib/shodim-auth";
import { getSettings, listEvents } from "@/lib/shodim-db";

export const metadata = { title: "Админ-панель — Сходим" };

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (user.role !== "admin") forbidden();

  const [events, settings, query] = await Promise.all([listEvents(), getSettings(), searchParams]);
  const selected = events.find(event => event.slug === query.edit);
  return (
    <AdminPanel key={selected?.slug ?? ""} initialEvents={events} initialSettings={settings} initialEdit={selected}
      account={<AccountControl user={user} inAdmin />} />
  );
}
