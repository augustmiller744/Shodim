import "server-only";
import type { Viewer } from "@/lib/shodim-auth";
import { cloudEnabled, cloudWriter } from "@/lib/shodim-cloud";
import { database } from "@/lib/shodim-db";

type SavedEvent = { slug: string; title: string };

export async function savedEvents(user: Viewer): Promise<SavedEvent[]> {
  if (cloudEnabled) {
    const { data } = await (await cloudWriter()).from("saved_events")
      .select("event:events!inner(slug,title)").eq("user_id", user.id)
      .order("event_slug").returns<{ event: SavedEvent }[]>().throwOnError();
    return data.map(row => row.event);
  }
  return database().prepare(`SELECT e.slug, e.title FROM saved_events s
    JOIN events e ON e.slug = s.event_slug WHERE s.user_id = ? ORDER BY e.slug`).all(user.id) as SavedEvent[];
}

export async function setSavedEvent(user: Viewer, slug: string, save: boolean) {
  if (cloudEnabled) {
    const table = (await cloudWriter()).from("saved_events");
    if (save) {
      const { error } = await table.insert({ event_slug: slug });
      if (error && error.code !== "23505" && error.code !== "23503") throw error;
    } else {
      await table.delete().eq("user_id", user.id).eq("event_slug", slug).throwOnError();
    }
    return;
  }
  if (save) {
    database().prepare(`INSERT OR IGNORE INTO saved_events (user_id,event_slug)
      SELECT ?,slug FROM events WHERE slug = ?`).run(user.id, slug);
  } else {
    database().prepare("DELETE FROM saved_events WHERE user_id = ? AND event_slug = ?").run(user.id, slug);
  }
}
