import { Suspense } from "react";
import { Playbill } from "@/components/shodim/playbill";
import { PlaybillStatus } from "@/components/shodim/playbill-status";
import { AccountControl } from "@/components/shodim/account-control";
import { currentUser } from "@/lib/shodim-auth";
import { getSettings, listEvents } from "@/lib/shodim-db";
import { previewState, withoutPreview } from "@/lib/screen-state";

export const dynamic = "force-dynamic";

async function LoadedPlaybill({ retry }: { retry: string }) {
  try {
    const [shows, settings, user] = await Promise.all([listEvents(), getSettings(), currentUser()]);
    if (!shows.length) return <PlaybillStatus state="empty" retry={retry} />;
    return <Playbill shows={shows} settings={settings} account={<AccountControl user={user} />} />;
  } catch (error) {
    console.error("Не удалось загрузить афишу", error);
    return <PlaybillStatus state="error" retry={retry} />;
  }
}

export default async function Home({ searchParams }: PageProps<"/">) {
  const query = await searchParams;
  const state = previewState(query.state);
  const retry = withoutPreview("/", query);
  if (state) return <PlaybillStatus state={state} retry={retry} />;
  return <Suspense fallback={<PlaybillStatus state="loading" retry={retry} />}>
    <LoadedPlaybill retry={retry} />
  </Suspense>;
}
