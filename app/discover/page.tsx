import Link from "next/link";
import { AppIcon, Brand } from "@/components/shodim/app-icons";
import { ShowCard } from "@/components/shodim/show-card";
import { getSettings, listEvents } from "@/lib/shodim-db";
import { genres } from "@/lib/shodim";

export const metadata = { title: "Подбор — Сходим" };

export default async function DiscoverPage({ searchParams }: PageProps<"/discover">) {
  const [shows, settings, params] = await Promise.all([listEvents(), getSettings(), searchParams]);
  const genre = genres.find(value => value === params.genre) ?? "Все";
  const results = shows.filter(show => genre === "Все" || show.genre === genre);
  return <main className="shodim-shell">
    <header className="brand-bar"><Brand /><span className="city"><AppIcon name="pin" size={15} />{settings.city}</span></header>
    <h1>Куда сходим?</h1>
    <nav className="choices" aria-label="Жанры">{["Все", ...genres].map(value =>
      <Link key={value} href={value === "Все" ? "/discover" : { pathname: "/discover", query: { genre: value } }}
        aria-current={genre === value ? "page" : undefined}>{value}</Link>)}</nav>
    <section className="collection" aria-labelledby="results"><h2 id="results">Подборка событий</h2>
      {results.length ? <ul className="show-list">{results.map(show => <ShowCard key={show.slug} show={show}
        date={show.days[0]} from="discover" compact />)}</ul> : <p className="empty">Событий пока нет.</p>}
    </section>
  </main>;
}
