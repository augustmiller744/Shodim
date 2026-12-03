"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { formatDate, formatPrice, genres, type Show, type SiteSettings } from "@/lib/shodim";

const initialDates = Array.from({ length: 7 }, (_, index) => `2026-12-${21 + index}`);
const defaultDate = "2026-12-26";
const genreOptions = ["Все", ...genres] as const;
const suggestions: Record<string, string> = { "night-soul": "Соул", "jazz-after-six": "Джаз", "sweeney-todd": "Мюзикл" };

function ShowCard({ show, date }: { show: Show; date: string }) {
  return (
    <li>
      <Link className="show-card" href={`/events/${show.slug}?date=${date}`}>
        <img className="poster" src={`/shodim/${show.cover}`} alt="" width="252" height="115" />
        <span className="card-copy">
          <strong>{show.title}</strong>
          <span className="secondary">{show.venue} · {formatDate(date, { day: "numeric", month: "short" })} · {show.time}</span>
          <span className="card-price">от {formatPrice(show.price)} / билет</span>
        </span>
      </Link>
    </li>
  );
}

export function Playbill({ shows, settings, account }: { shows: Show[]; settings: SiteSettings; account: ReactNode }) {
  const dates = [...new Set([...initialDates, ...shows.flatMap(show => show.days)])].sort();
  const [date, setDate] = useState(defaultDate);
  const [genre, setGenre] = useState<(typeof genreOptions)[number]>("Все");
  const [panel, setPanel] = useState<"filter" | "suggest" | null>(null);
  const matching = shows.filter(show => genre === "Все" || show.genre === genre);
  const daily = matching.filter(show => show.days.includes(date));
  const suggested = [...shows.slice(1), ...shows.slice(0, 1)].filter(show => matching.includes(show));
  const firstDate = (show: Show) => show.days.includes(date) ? date : show.days[0];

  return (
    <main className="shodim-shell playbill">
      <header className="brand-bar">
        <span className="wordmark">сходим</span>
        <span className="city"><img src="/shodim/pin.svg" width="16" height="16" alt="" />{settings.city}</span>
        {account}
      </header>
      <h1>{settings.heading}</h1>
      <div className="toolbar">
        <section className="calendar" aria-label="Даты показов">
          <p className="month">{formatDate(date, { month: "long", year: "numeric" })}</p>
          <div className="days">{dates.map(day => (
            <button type="button" key={day} aria-label={formatDate(day, { day: "numeric", month: "long", year: "numeric" })}
              aria-pressed={date === day} onClick={() => setDate(day)}>
              {Number(day.slice(8))}<small>{formatDate(day, day.slice(0, 7) === date.slice(0, 7) ? { weekday: "short" } : { month: "short" })}</small>
            </button>
          ))}</div>
        </section>
        <div className="tools">
          <button type="button" className="tool" aria-expanded={panel === "filter"} aria-controls="choices"
            onClick={() => setPanel(panel === "filter" ? null : "filter")}>
            <img src="/shodim/filter.svg" width="18" height="18" alt="" />{genre === "Все" ? "Фильтры" : genre}
          </button>
          <button type="button" className="tool rose" aria-expanded={panel === "suggest"} aria-controls="choices"
            onClick={() => setPanel(panel === "suggest" ? null : "suggest")}>
            <img src="/shodim/spark.svg" width="18" height="18" alt="" />Куда сходим?
          </button>
        </div>
      </div>
      <div id="choices">
        {panel === "filter" && <section className="choice-panel" aria-label="Фильтр по жанру">
          <h2>Жанр</h2><div className="choices">{genreOptions.map(value =>
            <button type="button" key={value} aria-pressed={genre === value} onClick={() => setGenre(value)}>{value}</button>
          )}</div>
        </section>}
        {panel === "suggest" && <section className="choice-panel" aria-label="Подбор события">
          <h2>Что хочется послушать?</h2>
          {shows.length ? <div className="choices">{shows.map(show =>
            <Link key={show.slug} href={`/events/${show.slug}?date=${firstDate(show)}`}>{suggestions[show.slug] ?? show.title}</Link>
          )}</div> : <p>Событий пока нет.</p>}
        </section>}
      </div>
      <section className="collection" aria-labelledby="daily">
        <h2 id="daily">Для тебя</h2>
        {daily.length ? <ul className="rail">{daily.map(show => <ShowCard key={show.slug} show={show} date={date} />)}</ul>
          : <p className="empty" role="status">На {formatDate(date)} таких показов нет.</p>}
      </section>
      {suggested.length > 0 && <section className="collection weekly" aria-labelledby="weekly">
        <h2 id="weekly">{shows.every(show => show.days.every(day => initialDates.includes(day))) ? "На этой неделе" : "Все события"}</h2>
        <ul className="rail">{suggested.map(show => <ShowCard key={show.slug} show={show} date={firstDate(show)} />)}</ul>
      </section>}
    </main>
  );
}
