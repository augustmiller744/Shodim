"use server";

import { redirect } from "next/navigation";
import { homeForRole, signIn, signOut } from "@/lib/shodim-auth";

export async function login(_previous: string, form: FormData) {
  const username = form.get("username");
  const password = form.get("password");
  if (typeof username !== "string" || !username.trim() || username.length > 64 ||
      typeof password !== "string" || !password || password.length > 128) {
    return "Неверный логин или пароль.";
  }
  const role = await signIn(username.trim().toLowerCase(), password);
  if (!role) return "Неверный логин или пароль.";
  redirect(homeForRole(role));
}

export async function logout() {
  await signOut();
  redirect("/");
}
