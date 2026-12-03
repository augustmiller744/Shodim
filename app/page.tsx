import { AccountControl } from "@/components/shodim/account-control";
import { Playbill } from "@/components/shodim/playbill";
import { currentUser } from "@/lib/shodim-auth";
import { getSettings, listEvents } from "@/lib/shodim-db";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [user, shows, settings] = await Promise.all([currentUser(), listEvents(), getSettings()]);
  return <Playbill shows={shows} settings={settings} account={<AccountControl user={user} />} />;
}
