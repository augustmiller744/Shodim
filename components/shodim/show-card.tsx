import Link from "next/link";
import { formatDate, formatPrice, type Show } from "@/lib/shodim";
import { AppIcon } from "./app-icons";

export function ShowCard({ show, date, genre, compact, from }: {
  show: Show; date: string; genre?: Show["genre"]; compact?: boolean; from?: "discover";
}) {
  const showDate = show.days.includes(date) ? date : show.days[0];
  const when = formatDate(showDate, { day: "numeric", month: "short" });
  return <li>
    <Link className={compact ? "show-row" : "show-card"} href={{
      pathname: `/events/${show.slug}`,
      query: {
        date: showDate,
        ...(date !== showDate && { listingDate: date }),
        ...(genre && { genre }),
        ...(from && { from }),
      },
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
