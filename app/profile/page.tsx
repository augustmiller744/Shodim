import { redirect } from "next/navigation";
import Link from "next/link";
import { logout } from "@/app/shodim-actions";
import { AppIcon, Brand } from "@/components/shodim/app-icons";
import { Button } from "@/components/ui/button";
import { currentUser } from "@/lib/shodim-auth";
import { savedEvents } from "@/lib/shodim-saved";

export default async function ProfilePage() {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (user.role === "admin") redirect("/admin");
  const saved = await savedEvents(user);
  return <main className="shodim-shell form-screen">
    <header className="brand-bar"><Brand /></header>
    <h1>Профиль</h1>
    <div className="profile-card"><span className="profile-avatar"><AppIcon name="profile" size={30} /></span>
      <strong>{user.name}</strong></div>
    <section className="saved-events">
      <h2>Сохранённые события</h2>
      {saved.length ? <ul>{saved.map(event => <li key={event.slug}>
        <Link href={`/events/${event.slug}`}>{event.title}</Link>
      </li>)}</ul> : <p>Открой событие в афише и нажми «Сохранить событие».</p>}
    </section>
    <form action={logout}><Button variant="outline" type="submit">Выйти</Button></form>
  </main>;
}
