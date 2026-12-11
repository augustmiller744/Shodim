import type { ReactNode } from "react";
import Link from "next/link";
import type { PreviewState } from "@/lib/screen-state";
import { AppIcon } from "./app-icons";
import { ScreenLoading, ScreenNotice } from "./screen-status";

export function EventFrame({ back, children }: { back: string; children: ReactNode }) {
  return <main className="shodim-shell event-screen">
    <header className="event-nav">
      <Link className="round-button" href={back} aria-label={back === "/discover" ? "Назад к подбору" : "Назад к афише"}>
        <AppIcon name="back" size={20} />
      </Link>
      <span>О событии</span>
    </header>
    {children}
  </main>;
}

export function EventStatus({ state, retry, back = "/" }: { state: PreviewState; retry: string; back?: string }) {
  return <EventFrame back={back}>
    <h1>Карточка события</h1>
    {state === "loading" ? <ScreenLoading screen="event" /> : state === "empty" ?
      <ScreenNotice state="empty" title="Событие недоступно" description="В расписании больше нет этого события. На афише можно выбрать другой показ." href="/" action="Выбрать другое событие" /> :
      <ScreenNotice state="error" title="Сведения не загрузились" description="Попробуйте ещё раз, чтобы увидеть площадку, время и цену билета." href={retry} action="Повторить загрузку" />}
  </EventFrame>;
}
