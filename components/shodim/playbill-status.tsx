import type { PreviewState } from "@/lib/screen-state";
import { Brand } from "./app-icons";
import { ScreenLoading, ScreenNotice } from "./screen-status";

export function PlaybillStatus({ state, retry }: { state: PreviewState; retry: string }) {
  return <main className="shodim-shell playbill">
    <header className="brand-bar"><Brand /></header>
    <h1>Афиша</h1>
    {state === "loading" ? <ScreenLoading screen="playbill" /> : state === "empty" ?
      <ScreenNotice state="empty" title="Показов пока нет" description="Здесь появятся спектакли и концерты, когда организатор добавит расписание." href={retry} action="Обновить афишу" /> :
      <ScreenNotice state="error" title="Расписание не загрузилось" description="Проверьте соединение и запросите афишу ещё раз." href={retry} action="Повторить загрузку" />}
  </main>;
}
