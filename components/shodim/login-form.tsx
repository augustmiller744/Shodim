"use client";

import { useActionState, useState } from "react";
import { login } from "@/app/shodim-actions";
import { Button } from "@/components/ui/button";

export function LoginForm() {
  const [error, action, pending] = useActionState(login, "");
  const [username, setUsername] = useState("");
  return (
    <form className="shodim-form" action={action}>
      <label>Логин<input name="username" required autoComplete="username" maxLength={64}
        value={username} onChange={event => setUsername(event.target.value)} /></label>
      <label>Пароль<input name="password" type="password" required autoComplete="current-password" maxLength={128} /></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <Button type="submit" disabled={pending}>{pending ? "Входим…" : "Войти"}</Button>
    </form>
  );
}
