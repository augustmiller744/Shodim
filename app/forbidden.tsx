import Link from "next/link";

export default function ForbiddenPage() {
  return (
    <main className="shodim-shell form-screen">
      <Link className="form-back" href="/">← К афише</Link>
      <h1>Доступ ограничен</h1>
      <p>Админ-панель доступна администратору.</p>
    </main>
  );
}
