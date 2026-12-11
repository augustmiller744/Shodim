import Link from "next/link";
import { formatDate, formatPrice, type Show } from "@/lib/shodim";
import { AppIcon } from "./app-icons";

export function ShowCard({ show, date, compact, from }: {
  show: Show; date: string; compact?: boolean; from?: "discover";
}) {
  const when = formatDate(date, { day: "numeric", month: "short" });
  return <li>
    <Link className={compact ? "show-row" : "show-card"} href={{
      pathname: `/events/${show.slug}`, query: { date, ...(from && { from }) },
    }}>
      <img className="poster" src={`/shodim/${show.cover}`} alt="" width="520" height="238" />
      <span className="card-copy">
        {!compact && <span className="genre-label">{show.genre} <span>·</span> {show.age}</span>}
        <strong>{show.title}</strong>
        <span className="secondary">{show.venue} · {when} · {show.time}</span>
        <span className="card-price">от {formatPrice(show.price)}</span>
      </span>
      {compact && <AppIcon name="arrow" size={16} />}
    </Link>
  </li>;
}
