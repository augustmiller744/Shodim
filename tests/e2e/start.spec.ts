import { test, expect, type Page } from "@playwright/test";

async function login(page: Page, username: "user" | "admin") {
  const variable = `SHODIM_${username.toUpperCase()}_PASSWORD`;
  const password = process.env[variable];
  if (!password) throw new Error(`${variable} is required for end-to-end testing`);
  await page.goto("/login");
  await page.getByLabel("Логин").fill(username);
  await page.getByLabel("Пароль").fill(password);
  await page.getByRole("button", { name: "Войти", exact: true }).click();
  await page.waitForURL(username === "admin" ? "/admin" : "/");
}

test("афиша и карточка события", async ({ page, request }) => {
  await page.goto("/");
  const daily = page.getByRole("region", { name: "Для тебя" });
  await daily.getByRole("link", { name: /Суини Тодд/ }).click();
  await expect(page.getByRole("heading", { name: "Суини Тодд" })).toBeVisible();
  await page.getByRole("link", { name: "Вернуться к афише" }).click();
  await expect(daily).toBeVisible();
  const response = await request.get("/api/health");
  expect(await response.json()).toMatchObject({ ok: true });
});

test("обычный пользователь не может открыть админку и изменить события", async ({ page }) => {
  const guest = await page.request.post("/api/admin/events", { data: {} });
  expect(guest.status()).toBe(401);
  await login(page, "user");
  await page.goto("/profile");
  await expect(page.getByText("Открой событие в афише и нажми «Сохранить событие».")).toBeVisible();
  const denied = await page.goto("/admin");
  expect(denied?.status()).toBe(403);
  await expect(page.getByRole("heading", { name: "Доступ ограничен" })).toBeVisible();
  const request = await page.request.post("/api/admin/events", {
    data: {},
    headers: { Origin: new URL(page.url()).origin },
  });
  expect(request.status()).toBe(403);
});

test("админ управляет событием через HTTP API", async ({ page }) => {
  await login(page, "admin");
  await expect(page.getByRole("heading", { name: "Админ-панель" })).toBeVisible();
  const crossOrigin = await page.request.post("/api/admin/events", {
    data: {}, headers: { Origin: "https://example.test" },
  });
  expect(crossOrigin.status()).toBe(403);
  const invalid = await page.request.post("/api/admin/events", {
    data: {}, headers: { Origin: new URL(page.url()).origin },
  });
  expect(invalid.status()).toBe(422);
  const title = `Проверка API ${Date.now()}`;
  await page.getByRole("button", { name: "Добавить событие" }).click();
  const titleField = page.getByLabel("Название события");
  await titleField.fill("   ");
  await page.getByRole("button", { name: "Создать событие" }).click();
  await expect(titleField).toBeFocused();
  expect(await titleField.evaluate((element: HTMLInputElement) => element.validationMessage)).toContain("только пробелы");
  await titleField.fill(title);
  await page.getByLabel("Площадка").fill("Тестовый театр");
  await page.getByLabel("Сцена").fill("Основная сцена");
  await page.getByLabel("Цена от, ₽").fill("2500");
  await page.getByLabel("Дата показа 1").fill("2026-12-26");
  await page.getByLabel("Описание").fill("Запись для проверки административной панели.");

  const [created] = await Promise.all([
    page.waitForResponse(response => response.url().endsWith("/api/admin/events") && response.request().method() === "POST"),
    page.getByRole("button", { name: "Создать событие" }).click(),
  ]);
  expect(created.status()).toBe(201);
  const { event } = await created.json();
  expect(event.title).toBe(title);

  await page.reload();
  const row = page.getByRole("listitem").filter({ hasText: title });
  await row.getByRole("button", { name: "Изменить" }).click();
  const otherTab = await page.context().newPage();
  await otherTab.goto(`/admin?edit=${event.slug}`);
  await expect(otherTab.getByLabel("Цена от, ₽")).toHaveValue("2500");
  await page.getByLabel("Цена от, ₽").fill("3100");
  const [edited] = await Promise.all([
    page.waitForResponse(response => response.url().endsWith(`/api/admin/events/${event.slug}`) && response.request().method() === "PATCH"),
    page.getByRole("button", { name: "Сохранить изменения" }).click(),
  ]);
  expect(edited.status()).toBe(200);
  expect((await edited.json()).event.price).toBe(3100);

  await otherTab.getByLabel("Цена от, ₽").fill("3200");
  const [conflict] = await Promise.all([
    otherTab.waitForResponse(response => response.url().endsWith(`/api/admin/events/${event.slug}`) && response.request().method() === "PATCH"),
    otherTab.getByRole("button", { name: "Сохранить изменения" }).click(),
  ]);
  expect(conflict.status()).toBe(409);
  await expect(otherTab.getByRole("main").getByRole("alert")).toContainText("Обнови страницу");
  await otherTab.close();

  const oldVersion = await page.request.delete(`/api/admin/events/${event.slug}`, {
    data: { version: event.version }, headers: { Origin: new URL(page.url()).origin },
  });
  expect(oldVersion.status()).toBe(409);

  await page.getByRole("link", { name: "Открыть афишу" }).click();
  const card = page.getByRole("region", { name: "Для тебя" }).getByRole("link", { name: new RegExp(title) });
  await expect(card).toContainText(/3\s100/);
  await page.getByRole("link", { name: "Админ-панель" }).click();
  await row.getByRole("button", { name: "Удалить", exact: true }).click();
  const [deleted] = await Promise.all([
    page.waitForResponse(response => response.url().endsWith(`/api/admin/events/${event.slug}`) && response.request().method() === "DELETE"),
    page.getByRole("dialog").getByRole("button", { name: "Удалить событие" }).click(),
  ]);
  expect(deleted.status()).toBe(204);

  await page.reload();
  await expect(row).toHaveCount(0);
  expect((await page.request.get(`/events/${event.slug}`)).status()).toBe(404);
});

test("настройки афиши сохраняются через API", async ({ page }) => {
  await login(page, "admin");
  await page.getByRole("button", { name: "Настройки афиши" }).click();
  const heading = page.getByLabel("Заголовок афиши");
  const original = await heading.inputValue();
  const updated = `Афиша · проверка настроек ${Date.now()}`;
  await heading.fill(updated);
  const [saved] = await Promise.all([
    page.waitForResponse(response => response.url().endsWith("/api/admin/settings") && response.request().method() === "PATCH"),
    page.getByRole("button", { name: "Сохранить настройки" }).click(),
  ]);
  expect(saved.status()).toBe(200);
  const { settings } = await saved.json();
  try {
    await page.getByRole("link", { name: "Открыть афишу" }).click();
    await expect(page.getByRole("heading", { name: updated, exact: true })).toBeVisible();
  } finally {
    const restored = await page.request.patch("/api/admin/settings", {
      data: { ...settings, heading: original },
      headers: { Origin: new URL(page.url()).origin },
    });
    expect(restored.status()).toBe(200);
  }
});
