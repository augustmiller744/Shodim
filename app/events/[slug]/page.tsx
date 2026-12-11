import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { AppIcon } from "@/components/shodim/app-icons";
import { getEvent } from "@/lib/shodim-db";
import { currentUser } from "@/lib/shodim-auth";
import { savedEvents } from "@/lib/shodim-saved";
import { changeSavedEvent } from "@/app/shodim-actions";
import { formatDate, formatPrice } from "@/lib/shodim";

export const dynamic = "force-dynamic";

export default async function EventPage({ params, searchParams }: PageProps<"/events/[slug]">) {
  const [{ slug }, query, user] = await Promise.all([params, searchParams, currentUser()]);
  const show = await getEvent(slug);
  if (!show) notFound();
  const saved = user?.role === "user" && (await savedEvents(user)).some(event => event.slug === slug);
  const requested = typeof query.date === "string" ? query.date : typeof query.day === "string" ? `2026-12-${query.day}` : "";
  const day = show.days.find(date => date === requested) ?? show.days.find(date => date === "2026-12-26") ?? show.days[0];
  const fromDiscover = query.from === "discover";
  const back = fromDiscover ? "/discover" : `/?date=${day}`;

  return (
    <main className="shodim-shell event-screen">
      <header className="event-nav"><Link className="round-button" href={back} aria-label={fromDiscover ? "Назад к подбору" : "Назад к афише"}>
        <AppIcon name="back" size={20} /></Link><span>О событии</span></header>
      <article className="event-grid">
        <img className="event-poster" src={`/shodim/${show.detailCover ?? show.cover}`} width="335" height="188"
          alt={`Афиша «${show.title}»`} />
        <div className="event-copy">
          <p className="event-genre">{show.genre} / {show.age}</p>
          <h1>{show.title}</h1>
          <p>{show.description}</p>
          <div className="event-facts">
            <div><AppIcon name="pin" /><span><strong>{show.venue}</strong><small>{show.stage}</small></span></div>
            <div><AppIcon name="calendar" /><span><strong>{formatDate(day)}</strong><small>Начало в {show.time}</small></span></div>
          </div>
          <aside className="price-note"><strong>Билеты от {formatPrice(show.price)}</strong>
            <p>Сервисный сбор уже включен в стоимость билета.</p>
          </aside>
        </div>
      </article>
      <div className="event-action">
        {user?.role === "user" && <form action={changeSavedEvent}>
          <input type="hidden" name="slug" value={slug} />
          <input type="hidden" name="state" value={saved ? "remove" : "save"} />
          <Button type="submit" variant="outline" aria-pressed={saved}>
            {saved ? "Убрать из сохранённых" : "Сохранить событие"}
          </Button>
        </form>}
        {user?.role === "admin" && <Button asChild variant="outline"><Link href={`/admin?edit=${show.slug}`}>Редактировать в админ-панели</Link></Button>}
        <Button asChild><Link href={back}>{fromDiscover ? "Вернуться к подбору" : "Вернуться к афише"}</Link></Button>
      </div>
    </main>
  );
}
