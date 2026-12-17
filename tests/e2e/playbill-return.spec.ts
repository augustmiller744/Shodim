import { expect, test, type Page } from "@playwright/test";

const daily = (page: Page) => page.getByRole("region", { name: /^Для тебя/ });
const day = (page: Page, date: number) => page.getByRole("button", { name: new RegExp(`^${date} декабря`) });

async function filter(page: Page, date: number, genre: string) {
  await page.goto("/");
  await day(page, date).click();
  await page.getByRole("button", { name: "Фильтры по жанру" }).click();
  await page.getByRole("dialog").getByRole("button", { name: genre, exact: true }).click();
  await expect(page.getByRole("button", { name: `Сбросить фильтр «${genre}»` })).toBeVisible();
}

test("А1 · дата, жанр, площадка, время и цена выбранного показа", async ({ page }) => {
  await filter(page, 24, "Мюзикл");
  const result = daily(page).getByRole("link");
  await expect(result).toHaveCount(1);
  await expect(result).toContainText("Суини Тодд");
  await expect(result).toContainText("Театр на Таганке");
  await expect(result).toContainText("19:00");
  await expect(result).toContainText("от 3 500 ₽");
  await result.click();

  const details = page.getByRole("article");
  await expect(details.getByRole("heading", { name: "Суини Тодд" })).toBeVisible();
  for (const fact of ["Мюзикл / 18+", "Театр на Таганке", "Основная сцена", "24 декабря", "Начало в 19:00", "Билеты от 3 500 ₽"]) {
    await expect(details.getByText(fact, { exact: true })).toBeVisible();
  }
});

test("А2 · после перезагрузки карточки и возврата видны только концерты", async ({ page }) => {
  await filter(page, 26, "Концерт");
  const links = daily(page).getByRole("link");
  await expect(links).toHaveCount(2);
  await daily(page).getByRole("link", { name: /Ночной соул/ }).click();
  const title = page.getByRole("heading", { name: "Ночной соул" });
  await expect(title).toBeVisible();
  await page.reload();
  await expect(title).toBeVisible();
  await page.getByRole("link", { name: "Вернуться к афише" }).click();

  await expect(day(page, 26)).toHaveAttribute("aria-pressed", "true");
  await expect(links).toHaveCount(2);
  await expect(daily(page).getByRole("heading")).toHaveText("Для тебя (2)");
  await expect(page.getByRole("button", { name: "Сбросить фильтр «Концерт»" })).toBeVisible();
  await expect(links).toContainText([/Ночной соул/, /Джаз после шести/]);
  await expect(daily(page)).not.toContainText("Суини Тодд");
});

test("А3 · недельная карточка показывает дату сеанса, стрелка возвращает в пустой день", async ({ page }) => {
  await filter(page, 21, "Мюзикл");
  const empty = daily(page).getByRole("status");
  const hint = "На 21 декабря таких показов нет. Выберите другую дату или жанр.";
  await expect(empty).toHaveText(hint);
  await expect(daily(page).getByRole("link")).toHaveCount(0);
  await page.getByRole("region", { name: "На этой неделе" }).getByRole("link", { name: /Суини Тодд/ }).click();
  await expect(page.getByRole("article").getByText("24 декабря", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Назад к афише" }).click();

  await expect(day(page, 21)).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "Сбросить фильтр «Мюзикл»" })).toBeVisible();
  await expect(empty).toHaveText(hint);
  await expect(daily(page).getByRole("link")).toHaveCount(0);
  await day(page, 24).click();
  await expect(daily(page).getByRole("link")).toHaveCount(1);
  await expect(daily(page).getByRole("link")).toContainText("Суини Тодд");
});
