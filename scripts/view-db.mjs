import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";
import { DatabaseSync } from "node:sqlite";
import { storagePath } from "../lib/shodim-storage.mjs";

if (existsSync(".env.local")) loadEnvFile(".env.local");
const path = storagePath();
if (!existsSync(path)) {
  console.error("Сначала запусти Start-Shodim.cmd, чтобы создать базу проекта.");
  process.exitCode = 1;
} else {
  const db = new DatabaseSync(path, { readOnly: true, timeout: 5000 });
  try {
    console.log("Файл базы данных:", path);
    console.log("\nСобытия (таблица events)");
    console.table(db.prepare(`
      SELECT title AS "Событие", venue AS "Площадка", price AS "Цена, ₽"
      FROM events ORDER BY sort_order, slug
    `).all());
    console.log("\nПользователи (таблица users)");
    console.table(db.prepare(`
      SELECT username AS "Логин", name AS "Имя", role AS "Роль"
      FROM users ORDER BY id
    `).all());
  } finally {
    db.close();
  }
}
