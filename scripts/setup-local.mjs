import { randomBytes } from "node:crypto";
import { appendFileSync, existsSync } from "node:fs";
import { loadEnvFile } from "node:process";

const path = ".env.local";
if (existsSync(path)) loadEnvFile(path);
const entries = {};
const randomPassword = () => randomBytes(18).toString("base64url");

for (const name of ["SHODIM_USER_PASSWORD", "SHODIM_ADMIN_PASSWORD"]) {
  if (!process.env[name]) entries[name] = randomPassword();
}
if (Object.keys(entries).length) {
  appendFileSync(path, "\n" + Object.entries(entries).map(([name, value]) => `${name}=${value}`).join("\n") + "\n", { mode: 0o600 });
}
console.log("Логины user и admin. Параметры запуска и пароли в .env.local.");
