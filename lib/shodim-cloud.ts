import "server-only";
import { createClient, type User } from "@supabase/supabase-js";
import { cookies } from "next/headers";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const cookieName = "shodim_cloud_session";
export const cloudEnabled = Boolean(url && key);

export function cloudClient(token?: string) {
  if (!url || !key) throw new Error("Missing Supabase configuration");
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    global: {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }),
    },
  });
}

export async function cloudWriter() {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) throw new Error("Missing Supabase session");
  return cloudClient(token);
}

function viewer(user: User) {
  const role = user.app_metadata.shodim_role === "admin" ? "admin" as const : "user" as const;
  return { id: user.id, role, name: role === "admin" ? "Админ" : "Пользователь" };
}

export async function cloudViewer() {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return undefined;
  const { data, error } = await cloudClient().auth.getUser(token);
  if (error && error.status && error.status >= 500) throw error;
  return data.user ? viewer(data.user) : undefined;
}

export async function cloudSignIn(login: string, password: string) {
  const email = login === "user" ? "visitor@example.com" : login === "admin" ? "admin@example.com" : login;
  const { data, error } = await cloudClient().auth.signInWithPassword({ email, password });
  if (error && error.status && error.status >= 500) throw error;
  if (!data.session) return undefined;
  (await cookies()).set(cookieName, data.session.access_token, {
    path: "/", httpOnly: true, secure: process.env.NODE_ENV === "production",
    sameSite: "lax", maxAge: data.session.expires_in,
  });
  return viewer(data.session.user).role;
}

export async function cloudSignOut() {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  if (token) {
    const { error } = await cloudClient().auth.admin.signOut(token, "local");
    if (error && error.status !== 401 && error.status !== 403 && error.status !== 404) throw error;
  }
  jar.delete(cookieName);
}
