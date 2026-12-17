"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { formatDate, genres, type Show, type SiteSettings } from "@/lib/shodim";
import { AppIcon, Brand } from "./app-icons";
import { ShowCard } from "./show-card";

const initialDates = Array.from({ length: 7 }, (_, index) => `2026-12-${21 + index}`);
const defaultDate = "2026-12-26";

export function Playbill({ shows, settings, account }: { shows: Show[]; settings: SiteSettings; account: ReactNode }) {
  const params = useSearchParams();
  const sheet = useRef<HTMLDialogElement>(null);
  const days = useRef<HTMLDivElement>(null);
  const [interactive, setInteractive] = useState(false);
  useEffect(() => setInteractive(true), []);
  const dates = [...new Set([...initialDates, ...shows.flatMap(show => show.days)])].sort();
  const date = dates.find(day => day === params.get("date")) ?? defaultDate;
  const genre = genres.find(value => value === params.get("genre")) ?? "Все";
  const activeGenre = genre === "Все" ? undefined : genre;
  const matching = shows.filter(show => !activeGenre || show.genre === activeGenre);
  const daily = matching.filter(show => show.days.includes(date));
  const weekly = [...matching.slice(1), ...matching.slice(0, 1)];
  const weekOnly = shows.every(show => show.days.every(day => initialDates.includes(day)));

  function select(key: "date" | "genre", value: string) {
    const url = new URL(window.location.href);
    if (value === "Все") url.searchParams.delete(key);
    else url.searchParams.set(key, value);
    window.history.replaceState(null, "", url);
  }

  useEffect(() => {
    const rail = days.current;
    const selected = rail?.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
    if (rail && selected) {
      const gap = selected.getBoundingClientRect().left - rail.getBoundingClientRect().left;
      if (gap < 0 || gap + selected.offsetWidth > rail.clientWidth) rail.scrollLeft += gap;
    }
  }, [date]);

  return <main className="shodim-shell playbill">
    <header className="brand-bar"><Brand /><span className="city"><AppIcon name="pin" size={15} />{settings.city}</span>
      <div className="desktop-account">{account}</div>
    </header>
    <div className="playbill-controls">
      <h1>{settings.heading}</h1>
      <button className="round-button filter-button" type="button" aria-label="Фильтры по жанру"
        aria-haspopup="dialog" disabled={!interactive} data-filtered={genre !== "Все"} onClick={() => sheet.current?.showModal()}>
        <AppIcon name="filter" /><span className="desktop-filter-label">Фильтрация</span>
      </button>
    <section className="calendar" aria-label="Даты показов">
      <p className="month"><AppIcon name="calendar" size={16} />{formatDate(date, { month: "long", year: "numeric" })}</p>
      <div className="days" ref={days}>{dates.map(day => <button key={day} type="button"
        aria-label={formatDate(day, { day: "numeric", month: "long", year: "numeric" })}
        aria-pressed={day === date} disabled={!interactive} onClick={() => select("date", day)}>
        <small>{formatDate(day, day.slice(0, 7) === date.slice(0, 7) ? { weekday: "short" } : { month: "short" })}</small>
        {Number(day.slice(8))}
      </button>)}</div>
    </section>
      <Link href="/discover" className="discover-shortcut"><AppIcon name="discover" size={18} />Куда сходим?</Link>
    </div>
    {genre !== "Все" && <button className="active-filter" type="button" aria-label={`Сбросить фильтр «${genre}»`}
      disabled={!interactive} onClick={() => select("genre", "Все")}>{genre}<AppIcon name="close" size={14} /></button>}

    <section className="collection" aria-labelledby="daily">
      <h2 id="daily">Для тебя ({daily.length})</h2>
      {daily.length ? <ul className="rail">{daily.map(show => <ShowCard key={show.slug} show={show} date={date} genre={activeGenre} />)}</ul>
        : <p className="empty" role="status">На {formatDate(date)} таких показов нет. Выберите другую дату или жанр.</p>}
    </section>
    {weekly.length > 0 && <section className="collection" aria-labelledby="weekly">
      <h2 id="weekly">{weekOnly ? "На этой неделе" : "Все события"}</h2>
      <ul className="show-list">{weekly.map(show => <ShowCard key={show.slug} show={show}
        date={date} genre={activeGenre} compact />)}</ul>
    </section>}

    <dialog ref={sheet} className="filter-sheet" aria-labelledby="filter-title"
      onClick={event => { if (event.target === sheet.current) sheet.current.close(); }}>
      <div className="sheet-content">
        <div className="sheet-heading"><h2 id="filter-title">Фильтр по жанру</h2>
          <button type="button" className="round-button" aria-label="Закрыть" onClick={() => sheet.current?.close()}><AppIcon name="close" /></button>
        </div>
        <div className="choices">{["Все", ...genres].map(value =>
          <button type="button" key={value} aria-pressed={genre === value}
            onClick={() => { select("genre", value); sheet.current?.close(); }}>{value}</button>)}</div>
      </div>
    </dialog>
  </main>;
}
