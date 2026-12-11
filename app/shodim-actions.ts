"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { currentUser, homeForRole, signIn, signOut } from "@/lib/shodim-auth";
import { setSavedEvent } from "@/lib/shodim-saved";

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

export async function changeSavedEvent(form: FormData) {
  const user = await currentUser();
  if (!user) redirect("/login");
  const slug = form.get("slug");
  const state = form.get("state");
  if (typeof slug !== "string" || !/^[a-z0-9-]{1,100}$/.test(slug) ||
      (state !== "save" && state !== "remove")) return;
  await setSavedEvent(user, slug, state === "save");
  revalidatePath("/profile");
  revalidatePath(`/events/${slug}`);
}
