import { Suspense } from "react";
import { EventFrame, EventStatus } from "@/components/shodim/event-screen";
import { previewState, withoutPreview, type Query } from "@/lib/screen-state";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { AppIcon } from "@/components/shodim/app-icons";
import { getEvent } from "@/lib/shodim-db";
import { currentUser } from "@/lib/shodim-auth";
import { savedEvents } from "@/lib/shodim-saved";
import { changeSavedEvent } from "@/app/shodim-actions";
import { formatDate, formatPrice, type Show } from "@/lib/shodim";

export const dynamic = "force-dynamic";

export default async function EventPage({ params, searchParams }: PageProps<"/events/[slug]">) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const state = previewState(query.state);
  const retry = withoutPreview(`/events/${encodeURIComponent(slug)}`, query);
  const previous = query.from === "discover" ? "/discover" : "/";
  if (state) return <EventStatus state={state} retry={retry} back={previous} />;

  let show;
  try {
    if (slug === "sweeney-todd" && query.kt4 === "check-load") {
      throw new Error("KT4_EVENT_LOAD: учебный сбой загрузки карточки");
    }
    show = await getEvent(slug);
  } catch (error) {
    console.error("Не удалось загрузить событие", error);
    return <EventStatus state="error" retry={retry} back={previous} />;
  }
  if (!show) notFound();
  return <Suspense fallback={<EventStatus state="loading" retry={retry} back={previous} />}>
    <EventDetails show={show} query={query} retry={retry} />
  </Suspense>;
}

async function EventDetails({ show, query, retry }: { show: Show; query: Query; retry: string }) {
  const { slug } = show;
  const requested = typeof query.date === "string" ? query.date : typeof query.day === "string" ? `2026-12-${query.day}` : "";
  const day = show.days.find(date => date === requested) ?? show.days.find(date => date === "2026-12-26") ?? show.days[0];
  const fromDiscover = query.from === "discover";
  const listingDate = typeof query.listingDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(query.listingDate)
    ? query.listingDate : day;
  const filters = new URLSearchParams({ date: listingDate });
  if (query.genre === show.genre) filters.set("genre", show.genre);
  const back = fromDiscover ? "/discover" : `/?${filters}`;

  let user;
  let saved = false;
  try {
    user = await currentUser();
    if (user?.role === "user") saved = (await savedEvents(user)).some(event => event.slug === slug);
  } catch (error) {
    console.error("Не удалось загрузить данные карточки", error);
    return <EventStatus state="error" retry={retry} back={back} />;
  }
  return (
    <EventFrame back={back}>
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
    </EventFrame>
  );
}
