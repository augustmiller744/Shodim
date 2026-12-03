import "server-only";
import { currentUser } from "@/lib/shodim-auth";
import { ages, covers, genres, type EventInput } from "@/lib/shodim";

export const apiError = (error: string, status: number) => Response.json({ error }, { status });

export async function authorizeWrite(request: Request) {
  const user = await currentUser();
  if (!user) return apiError("Войди в «Сходим».", 401);
  if (user.role !== "admin") return apiError("Действие доступно администратору.", 403);
  // Next.js can normalize the hostname in request.url. Host is the authority the browser requested.
  const host = request.headers.get("host");
  const protocol = new URL(request.url).protocol;
  if (!host || request.headers.get("origin") !== `${protocol}//${host}`) {
    return apiError("Источник запроса не разрешен.", 403);
  }
}

export async function readPayload(request: Request): Promise<Record<string, unknown> | null> {
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") return null;
  try {
    const value: unknown = await request.json();
    if (value && typeof value === "object" && !Array.isArray(value)) return value as Record<string, unknown>;
    return null;
  } catch {
    return null;
  }
}

export function validateVersion(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 2_147_483_647;
}

export function requiredText(value: unknown, limit: number) {
  return typeof value === "string" && value.trim().length <= limit && !value.includes("\0") ? value.trim() : "";
}

function isDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function validateEvent(body: Record<string, unknown>): EventInput | null {
  const title = requiredText(body.title, 120);
  const venue = requiredText(body.venue, 120);
  const stage = requiredText(body.stage, 120);
  const description = requiredText(body.description, 2000);
  const genre = genres.find(item => item === body.genre);
  const age = ages.find(item => item === body.age);
  const cover = covers.find(([file]) => file === body.cover)?.[0];
  const { price, days, time } = body;
  if (!title || !venue || !stage || !description || !genre || !age || !cover ||
      typeof price !== "number" || !Number.isInteger(price) || price < 1 || price > 1_000_000 ||
      typeof time !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time) ||
      !Array.isArray(days) || days.length < 1 || days.length > 30 || !days.every(isDate)) return null;

  return { title, venue, stage, description, genre, age, cover, price, time, days: [...new Set(days)].sort() };
}
