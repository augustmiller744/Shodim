import Link from "next/link";
import { logout } from "@/app/shodim-actions";
import type { Viewer } from "@/lib/shodim-auth";

export function AccountControl({ user, inAdmin = false }: { user?: Viewer; inAdmin?: boolean }) {
  if (!user) return <Link className="account-button" href="/login">Войти</Link>;
  return (
    <form className="account-control" action={logout}>
      {inAdmin ? <span>{user.name}</span> : <Link className="account-button" href={user.role === "admin" ? "/admin" : "/profile"}>
        {user.role === "admin" ? "Админ-панель" : "Профиль"}
      </Link>}
      <button className="account-button" type="submit">Выйти</button>
    </form>
  );
}
