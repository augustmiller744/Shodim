import { deleteEvent, editEvent, getEvent } from "@/lib/shodim-db";
import { apiError, authorizeWrite, readPayload, validateEvent, validateVersion } from "@/lib/shodim-admin-api";

async function staleOrMissing(slug: string) {
  return await getEvent(slug)
    ? apiError("Запись уже изменилась. Обнови страницу и повтори действие.", 409)
    : apiError("Событие уже удалено или не найдено.", 404);
}

export async function PATCH(request: Request, { params }: RouteContext<"/api/admin/events/[slug]">) {
  const denied = await authorizeWrite(request);
  if (denied) return denied;
  const body = await readPayload(request);
  if (!body) return apiError("Ожидается объект JSON.", 400);
  const event = validateEvent(body);
  if (!event || !validateVersion(body.version)) return apiError("Проверь поля события и даты показа.", 422);

  const { slug } = await params;
  if (slug.length > 100) return apiError("Событие не найдено.", 404);
  const saved = await editEvent(slug, body.version, event);
  return saved ? Response.json({ event: saved }) : staleOrMissing(slug);
}

export async function DELETE(request: Request, { params }: RouteContext<"/api/admin/events/[slug]">) {
  const denied = await authorizeWrite(request);
  if (denied) return denied;
  const body = await readPayload(request);
  if (!body) return apiError("Ожидается объект JSON.", 400);
  if (!validateVersion(body.version)) return apiError("Не указана версия записи.", 422);

  const { slug } = await params;
  if (slug.length > 100) return apiError("Событие не найдено.", 404);
  return await deleteEvent(slug, body.version) ? new Response(null, { status: 204 }) : staleOrMissing(slug);
}
