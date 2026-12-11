import "server-only";
import { randomUUID } from "node:crypto";
import type { EventInput, Show, SiteSettings } from "@/lib/shodim";
import { openStorage } from "@/lib/shodim-storage.mjs";
import { cloudClient, cloudEnabled, cloudWriter } from "@/lib/shodim-cloud";

const runtime = globalThis as typeof globalThis & { shodimStorage?: ReturnType<typeof openStorage> };

export function database() {
  if (process.env.VERCEL || process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    throw new Error("Configure both the Supabase project URL and publishable key");
  }
  return runtime.shodimStorage ??= openStorage();
}

const eventColumns = "slug, title, genre, age, venue, stage, description, cover, detailCover, price, days, time, version";

type EventRow = Omit<Show, "days"> & { days: string };

function toShow({ days, ...event }: EventRow): Show {
  return { ...event, days: JSON.parse(days) as string[] };
}

function eventValues(event: EventInput) {
  return [event.title, event.genre, event.age, event.venue, event.stage, event.description,
    event.cover, event.price, JSON.stringify(event.days), event.time];
}

export async function listEvents() {
  if (cloudEnabled) {
    const { data } = await cloudClient().from("events").select(eventColumns)
      .order("sort_order").order("slug").throwOnError();
    return data as Show[];
  }
  const rows = database().prepare(`SELECT ${eventColumns} FROM events ORDER BY sort_order, slug`).all() as EventRow[];
  return rows.map(toShow);
}

export async function getEvent(slug: string): Promise<Show | undefined> {
  if (cloudEnabled) {
    const { data } = await cloudClient().from("events").select(eventColumns)
      .eq("slug", slug).maybeSingle().throwOnError();
    return data ?? undefined;
  }
  const row = database().prepare(`SELECT ${eventColumns} FROM events WHERE slug = ?`).get(slug) as EventRow | undefined;
  return row && toShow(row);
}

export async function addEvent(event: EventInput) {
  if (cloudEnabled) {
    const { data } = await (await cloudWriter()).from("events")
      .insert({ ...event, slug: "event-" + randomUUID() }).select(eventColumns).single().throwOnError();
    return data as Show;
  }
  const row = database().prepare(`
    INSERT INTO events (title, genre, age, venue, stage, description, cover, price, days, time, slug, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, (SELECT COALESCE(MAX(sort_order), -1) + 1 FROM events))
    RETURNING ${eventColumns}
  `).get(...eventValues(event), "event-" + randomUUID()) as EventRow;
  return toShow(row);
}

export async function editEvent(slug: string, version: number, event: EventInput): Promise<Show | undefined> {
  if (cloudEnabled) {
    const { data } = await (await cloudWriter()).from("events").update(event)
      .eq("slug", slug).eq("version", version).select(eventColumns).maybeSingle().throwOnError();
    return data ?? undefined;
  }
  const row = database().prepare(`
    UPDATE events SET title = ?, genre = ?, age = ?, venue = ?, stage = ?, description = ?,
      cover = ?, price = ?, days = ?, time = ?,
      detailCover = CASE WHEN cover = ? THEN detailCover ELSE NULL END,
      version = version + 1
    WHERE slug = ? AND version = ? RETURNING ${eventColumns}
  `).get(...eventValues(event), event.cover, slug, version) as EventRow | undefined;
  return row && toShow(row);
}

export async function deleteEvent(slug: string, version: number) {
  if (cloudEnabled) {
    const { data } = await (await cloudWriter()).from("events").delete()
      .eq("slug", slug).eq("version", version).select("slug").throwOnError();
    return data.length === 1;
  }
  const result = database().prepare("DELETE FROM events WHERE slug = ? AND version = ?").run(slug, version);
  return result.changes === 1;
}

export async function getSettings() {
  if (cloudEnabled) {
    const { data } = await cloudClient().from("site_settings").select("heading,city,version")
      .eq("id", 1).single().throwOnError();
    return data as SiteSettings;
  }
  const row = database().prepare("SELECT heading, city, version FROM site_settings WHERE id = 1").get() as SiteSettings;
  return { ...row };
}

export async function updateSettings({ heading, city, version }: SiteSettings): Promise<SiteSettings | undefined> {
  if (cloudEnabled) {
    const { data } = await (await cloudWriter()).from("site_settings").update({ heading, city })
      .eq("id", 1).eq("version", version).select("heading,city,version").maybeSingle().throwOnError();
    return data ?? undefined;
  }
  const row = database().prepare(`
    UPDATE site_settings SET heading = ?, city = ?, version = version + 1 WHERE id = 1 AND version = ?
    RETURNING heading, city, version
  `).get(heading, city, version) as SiteSettings | undefined;
  return row && { ...row };
}
