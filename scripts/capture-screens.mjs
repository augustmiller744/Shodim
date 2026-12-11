import { chromium, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const origin = process.env.SHODIM_SCREENSHOT_ORIGIN || "http://127.0.0.1:3000";
const directory = new URL("../docs/screens/", import.meta.url);
await mkdir(directory, { recursive: true });

const screens = [
  { name: "playbill", path: "/", success: "Для тебя (3)", empty: "Показов пока нет", error: "Расписание не загрузилось" },
  { name: "event", path: "/events/sweeney-todd", success: "Суини Тодд", empty: "Событие недоступно", error: "Сведения не загрузились" },
];
const states = ["success", "loading", "empty", "error"];
const sizes = [[375, 812], [768, 1024], [1440, 900]];

const browser = await chromium.launch({ executablePath: process.env.SHODIM_TEST_CHROMIUM });
try {
  for (const [width, height] of sizes) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1, locale: "ru-RU", reducedMotion: "reduce" });
    for (const screen of screens) {
      for (const state of states) {
        if (width !== 375 && screen.name !== "playbill" && state !== "success") continue;
        await page.setViewportSize({ width, height });
        const url = new URL(screen.path, origin);
        url.searchParams.set("state", state);
        const response = await page.goto(url.href);
        if (response?.status() !== 200) throw new Error(`HTTP ${response?.status()} — ${url}`);
        if (state === "loading") {
          await expect(page.getByRole("region", { name: "Загрузка" })).toBeVisible();
        } else {
          await expect(page.getByRole("heading", { name: screen[state], exact: true })).toBeVisible();
        }
        await page.evaluate(async () => {
          await document.fonts.ready;
          await Promise.all([...document.images].map(image => image.decode()));
        });
        const heightNeeded = await page.evaluate(() => document.documentElement.scrollHeight);
        if (heightNeeded > height) await page.setViewportSize({ width, height: heightNeeded });
        const bounds = await page.evaluate(() => {
          const root = document.documentElement;
          const problems = [];
          if (root.scrollWidth > root.clientWidth) problems.push("Горизонтальная прокрутка страницы");
          for (const el of document.querySelectorAll("main h1, main h2, main .card-copy, main .screen-status, main .event-copy")) {
            if (el.scrollWidth > el.clientWidth + 1) problems.push(el.className || el.tagName);
          }
          return problems;
        });
        if (bounds.length) throw new Error(`${url} / ${width}: ${bounds.join(", ")}`);
        const filename = `${screen.name}-${state}-${width}.png`;
        await page.screenshot({ path: fileURLToPath(new URL(filename, directory)), animations: "disabled" });
        console.log(filename);
        if (state === "empty" || state === "error") {
          const link = page.locator(".screen-status a");
          await link.click();
          await expect(page.getByRole("heading", { name: state === "empty" || screen.name === "playbill" ? "Для тебя (3)" : "Суини Тодд", exact: true })).toBeVisible();
          if (new URL(page.url()).searchParams.has("state")) throw new Error("Ссылка оставила демонстрационное состояние");
        }
      }
    }
    await page.close();
  }
} finally {
  await browser.close();
}
