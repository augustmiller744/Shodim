import { addEvent } from "@/lib/shodim-db";
import { apiError, authorizeWrite, readPayload, validateEvent } from "@/lib/shodim-admin-api";

export async function POST(request: Request) {
  const denied = await authorizeWrite(request);
  if (denied) return denied;
  const body = await readPayload(request);
  if (!body) return apiError("Ожидается объект JSON.", 400);
  const event = validateEvent(body);
  if (!event) return apiError("Проверь поля события и укажи хотя бы одну корректную дату показа.", 422);

  const created = await addEvent(event);
  return Response.json({ event: created }, {
    status: 201,
    headers: { Location: `/events/${created.slug}` },
  });
}
