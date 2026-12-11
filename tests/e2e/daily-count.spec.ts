import { expect, test } from "@playwright/test";

test("счётчик соответствует карточкам после выбора жанра и даты", async ({ page }) => {
  await page.goto("/");
  const daily = page.getByRole("region", { name: /^Для тебя/ });
  const heading = daily.getByRole("heading", { level: 2 });
  const cards = daily.getByRole("listitem");

  await expect(heading).toHaveText("Для тебя (3)");
  await expect(cards).toHaveCount(3);

  await page.getByRole("button", { name: /^Фильтры/ }).click();
  await page.getByRole("button", { name: "Мюзикл", exact: true }).click();
  await expect(heading).toHaveText("Для тебя (1)");
  await expect(cards).toHaveCount(1);

  await page.getByRole("button", { name: /21 декабря/ }).click();
  await expect(heading).toHaveText("Для тебя (0)");
  await expect(cards).toHaveCount(0);
  await expect(daily.getByRole("status")).toContainText("показов нет");
});
