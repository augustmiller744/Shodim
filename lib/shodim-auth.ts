import "server-only";
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { database } from "@/lib/shodim-db";
import { cloudEnabled, cloudSignIn, cloudSignOut, cloudViewer } from "@/lib/shodim-cloud";

export type Viewer = { id: number | string; name: string; role: "user" | "admin" };

export function homeForRole(role: Viewer["role"]) {
  return role === "admin" ? "/admin" : "/";
}

const cookieName = "shodim_session";
const sessionSeconds = 604800;
const deriveKey = promisify(scrypt);
const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export async function currentUser(): Promise<Viewer | undefined> {
  if (cloudEnabled) return cloudViewer();
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return undefined;
  return database().prepare(`
    SELECT users.id, users.name, users.role FROM sessions JOIN users ON users.id = sessions.user_id
    WHERE sessions.token_hash = ? AND sessions.expires_at > ?
  `).get(hashToken(token), Date.now()) as Viewer | undefined;
}

export async function signIn(username: string, password: string): Promise<Viewer["role"] | undefined> {
  if (cloudEnabled) return cloudSignIn(username, password);
  const db = database();
  const user = db.prepare("SELECT id, password_hash, role FROM users WHERE username = ?").get(username) as
    { id: number; password_hash: string; role: Viewer["role"] } | undefined;
  const [salt, hash] = user?.password_hash.split(":") ?? ["0".repeat(32), "0".repeat(128)];
  const key = await deriveKey(password, salt, 64) as Buffer;
  const expected = Buffer.from(hash, "hex");
  if (expected.length !== key.length || !timingSafeEqual(key, expected) || !user) return undefined;

  const jar = await cookies();
  const token = randomBytes(32).toString("base64url");
  const previous = jar.get(cookieName)?.value;
  const now = Date.now();
  db.exec("BEGIN IMMEDIATE");
  try {
    db.prepare("DELETE FROM sessions WHERE expires_at <= ? OR token_hash = ?")
      .run(now, previous ? hashToken(previous) : null);
    db.prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)")
      .run(hashToken(token), user.id, now + sessionSeconds * 1000);
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
  jar.set(cookieName, token, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: sessionSeconds,
  });
  return user.role;
}

export async function signOut() {
  if (cloudEnabled) return cloudSignOut();
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  if (token) database().prepare("DELETE FROM sessions WHERE token_hash = ?").run(hashToken(token));
  jar.delete(cookieName);
}
