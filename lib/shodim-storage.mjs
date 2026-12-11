import { randomBytes, scryptSync } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";

const schema = `
  CREATE TABLE events (
    slug TEXT PRIMARY KEY NOT NULL,
    title TEXT NOT NULL,
    genre TEXT NOT NULL CHECK (genre IN ('Мюзикл', 'Концерт')),
    age TEXT NOT NULL CHECK (age IN ('0+', '6+', '12+', '16+', '18+')),
    venue TEXT NOT NULL,
    stage TEXT NOT NULL,
    description TEXT NOT NULL,
    cover TEXT NOT NULL,
    detailCover TEXT,
    price INTEGER NOT NULL CHECK (price BETWEEN 1 AND 1000000),
    days TEXT NOT NULL CHECK (json_valid(days)),
    time TEXT NOT NULL,
    sort_order INTEGER NOT NULL,
    version INTEGER NOT NULL DEFAULT 1
  ) STRICT;
  CREATE TABLE users (
    id INTEGER PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('user', 'admin')),
    password_hash TEXT NOT NULL
  ) STRICT;
  CREATE TABLE sessions (
    token_hash TEXT PRIMARY KEY NOT NULL,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
  ) STRICT;
`;

const settings = `
  CREATE INDEX sessions_expiration ON sessions (expires_at);
  CREATE TABLE site_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    heading TEXT NOT NULL,
    city TEXT NOT NULL,
    version INTEGER NOT NULL DEFAULT 1
  ) STRICT;
  INSERT INTO site_settings (id, heading, city) VALUES (1, 'Афиша Москвы', 'Москва');
  PRAGMA user_version = 2;
`;

const seed = `
  INSERT INTO events (slug, title, genre, age, venue, stage, description, cover, detailCover, price, days, time, sort_order) VALUES
    ('sweeney-todd', 'Суини Тодд', 'Мюзикл', '18+', 'Театр на Таганке', 'Основная сцена',
      'Маньяк-цирюльник с Флит-стрит', 'sweeney.png', 'sweeney-detail.png', 3500, '["2026-12-24","2026-12-26"]', '19:00', 0),
    ('night-soul', 'Ночной соул', 'Концерт', '16+', 'Малый клуб', 'Клубная сцена',
      'Камерный вечер соула с живым вокалом.', 'soul.png', NULL, 4200, '["2026-12-25","2026-12-26","2026-12-27"]', '19:00', 1),
    ('jazz-after-six', 'Джаз после шести', 'Концерт', '16+', 'Джаз-клуб', 'Малый зал',
      'Вечер акустического джаза с контрабасом и фортепиано.', 'jazz.png', NULL, 3800, '["2026-12-22","2026-12-23","2026-12-26"]', '19:00', 2);
`;

/** @param {DatabaseSync} db */
function migrate(db) {
  const version = db.prepare("PRAGMA user_version").get()?.user_version;
  if (version === 3) return;
  if (version === 0) {
    db.exec(schema);
    db.exec(seed);
  } else if (version === 1) {
    db.exec(`
      UPDATE events SET days = (
        SELECT json_group_array(CASE WHEN type = 'integer' THEN printf('2026-12-%02d', value) ELSE value END)
        FROM json_each(events.days)
      );
    `);
  } else if (version !== 2) {
    throw new Error(`Unsupported SQLite schema version: ${version}`);
  }
  if (version < 2) db.exec(settings);
  db.exec(`
    CREATE TABLE saved_events (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      event_slug TEXT NOT NULL REFERENCES events(slug) ON DELETE CASCADE,
      PRIMARY KEY (user_id, event_slug)
    ) STRICT;
    CREATE INDEX saved_events_slug_idx ON saved_events(event_slug);
    PRAGMA user_version = 3;
  `);
}

export function storagePath() {
  return resolve(process.env.SHODIM_DB_PATH || ".data/shodim.sqlite");
}

export function openStorage() {
  const path = storagePath();
  mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path, { timeout: 5000 });
  try {
    db.exec("BEGIN IMMEDIATE");
    migrate(db);
    const findUser = db.prepare("SELECT id FROM users WHERE username = ?");
    const insertUser = db.prepare("INSERT INTO users (username, name, role, password_hash) VALUES (?, ?, ?, ?)");
    for (const [username, name, password] of [
      ["user", "Пользователь", process.env.SHODIM_USER_PASSWORD],
      ["admin", "Админ", process.env.SHODIM_ADMIN_PASSWORD],
    ]) {
      if (!password || findUser.get(username)) continue;
      const salt = randomBytes(16).toString("hex");
      insertUser.run(username, name, username, `${salt}:${scryptSync(password, salt, 64).toString("hex")}`);
    }
    db.exec("COMMIT");
    return db;
  } catch (error) {
    db.close();
    throw error;
  }
}
