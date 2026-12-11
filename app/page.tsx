import { Playbill } from "@/components/shodim/playbill";
import { AccountControl } from "@/components/shodim/account-control";
import { currentUser } from "@/lib/shodim-auth";
import { getSettings, listEvents } from "@/lib/shodim-db";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [shows, settings, user] = await Promise.all([listEvents(), getSettings(), currentUser()]);
  return <Playbill shows={shows} settings={settings} account={<AccountControl user={user} />} />;
}
