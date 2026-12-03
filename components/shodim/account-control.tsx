import Link from "next/link";
import { logout } from "@/app/shodim-actions";
import type { Viewer } from "@/lib/shodim-auth";

export function AccountControl({ user, inAdmin = false }: { user?: Viewer; inAdmin?: boolean }) {
  if (!user) return <Link className="account-button" href="/login">Войти</Link>;
  return (
    <form className="account-control" action={logout}>
      {user.role === "admin" && !inAdmin ? <Link className="account-button" href="/admin">Админ-панель</Link> : <span>{user.name}</span>}
      <button className="account-button" type="submit">Выйти</button>
    </form>
  );
}
