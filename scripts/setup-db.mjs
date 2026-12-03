import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";
import { openStorage } from "../lib/shodim-storage.mjs";

if (existsSync(".env.local")) loadEnvFile(".env.local");
const db = openStorage();
db.close();
console.log("SQLite готова.");
