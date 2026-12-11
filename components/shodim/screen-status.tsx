import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AppIcon } from "./app-icons";

type NoticeProps = {
  state: "empty" | "error";
  title: string;
  description: string;
  href: string;
  action: string;
};

export function ScreenNotice({ state, title, description, href, action }: NoticeProps) {
  return (
    <section className="screen-status" data-state={state} aria-labelledby="status-title">
      <span className="status-icon"><AppIcon name="ticket" /></span>
      <h2 id="status-title">{title}</h2>
      <p role={state === "error" ? "alert" : "status"}>{description}</p>
      <Button asChild><Link href={href}>{action}</Link></Button>
    </section>
  );
}

function SkeletonCard() {
  return <div className="skeleton-card">
    <div className="skeleton-cover" /><div className="skeleton-line" /><div className="skeleton-line short" />
  </div>;
}

export function ScreenLoading({ screen }: { screen: "playbill" | "event" }) {
  const playbill = screen === "playbill";
  return (
    <section className="screen-loading" aria-label="Загрузка" aria-busy="true">
      <p role="status">{playbill ? "Загружаем расписание…" : "Загружаем сведения о показе…"}</p>
      {playbill ? <div className="skeleton-cards" aria-hidden="true">
        <SkeletonCard /><SkeletonCard /><SkeletonCard />
      </div> : <div className="event-grid" aria-hidden="true">
        <div className="skeleton-cover" /><div><div className="skeleton-line" /><div className="skeleton-line short" /></div>
      </div>}
    </section>
  );
}
