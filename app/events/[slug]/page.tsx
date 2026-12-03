import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { getEvent } from "@/lib/shodim-db";
import { currentUser } from "@/lib/shodim-auth";
import { formatDate, formatPrice } from "@/lib/shodim";

export const dynamic = "force-dynamic";

export default async function EventPage({ params, searchParams }: PageProps<"/events/[slug]">) {
  const [{ slug }, query, user] = await Promise.all([params, searchParams, currentUser()]);
  const show = await getEvent(slug);
  if (!show) notFound();
  const requested = typeof query.date === "string" ? query.date : typeof query.day === "string" ? `2026-12-${query.day}` : "";
  const day = show.days.find(date => date === requested) ?? show.days.find(date => date === "2026-12-26") ?? show.days[0];

  return (
    <main className="shodim-shell event-screen">
      <header className="event-nav"><Link href="/" aria-label="Назад к афише">
        <img src="/shodim/back.svg" width="18" height="18" alt="" />О событии
      </Link></header>
      <article className="event-grid">
        <img className="event-poster" src={`/shodim/${show.detailCover ?? show.cover}`} width="335" height="188"
          alt={`Афиша «${show.title}»`} />
        <div className="event-copy">
          <p className="event-genre">{show.genre} / {show.age}</p>
          <h1>{show.title}</h1>
          <p>{show.description}</p>
          <h2>{show.venue}</h2>
          <p className="secondary">{show.stage} · {formatDate(day)} в {show.time}</p>
          <aside className="price-note"><strong>Билеты от {formatPrice(show.price)}</strong>
            <p>Сервисный сбор уже включен в стоимость билета.</p>
          </aside>
        </div>
      </article>
      <div className="event-action">
        {user?.role === "admin" && <Button asChild variant="outline"><Link href={`/admin?edit=${show.slug}`}>Редактировать в админ-панели</Link></Button>}
        <Button asChild><Link href="/">Вернуться к афише</Link></Button>
      </div>
    </main>
  );
}
