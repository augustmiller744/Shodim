import { apiError, authorizeWrite, readPayload, requiredText, validateVersion } from "@/lib/shodim-admin-api";
import { updateSettings } from "@/lib/shodim-db";

export async function PATCH(request: Request) {
  const denied = await authorizeWrite(request);
  if (denied) return denied;
  const body = await readPayload(request);
  if (!body) return apiError("Ожидается объект JSON.", 400);
  const heading = requiredText(body.heading, 80);
  const city = requiredText(body.city, 50);
  if (!heading || !city || !validateVersion(body.version)) return apiError("Укажи название афиши и город.", 422);

  const settings = await updateSettings({ heading, city, version: body.version });
  return settings ? Response.json({ settings }) : apiError("Настройки уже изменились. Обнови страницу.", 409);
}
