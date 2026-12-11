"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { AdminEventForm } from "@/components/shodim/admin-event-form";
import { Brand } from "@/components/shodim/app-icons";
import { formatDate, formatPrice, type EventInput, type Show, type SiteSettings } from "@/lib/shodim";

async function write<T>(path: string, method: "POST" | "PATCH" | "DELETE", body: object): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("Связь с сервером прервалась. Обнови страницу и проверь, сохранилось ли изменение.");
  }
  if (response.status >= 500) {
    throw new Error("Сервер временно недоступен. Обнови страницу и проверь, сохранилось ли изменение.");
  }
  if (response.status === 204) return undefined as T;
  const result = await response.json().catch(() => null);
  if (!response.ok) throw new Error(result?.error ?? "Сервер не сохранил изменения. Попробуй еще раз.");
  return result as T;
}

export function AdminPanel({ initialEvents, initialSettings, initialEdit, account }: {
  initialEvents: Show[];
  initialSettings: SiteSettings;
  initialEdit?: Show;
  account: ReactNode;
}) {
  const [events, setEvents] = useState(initialEvents);
  const [settings, setSettings] = useState(initialSettings);
  const [section, setSection] = useState<"events" | "settings">("events");
  const [editor, setEditor] = useState<"new" | Show | null>(initialEdit ?? null);
  const [removing, setRemoving] = useState<Show | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const [interactive, setInteractive] = useState(false);
  useEffect(() => setInteractive(true), []);
  const busy = pending || !interactive;

  function switchSection(next: typeof section) {
    setSection(next);
    setEditor(null);
    setError("");
    setStatus("");
  }

  function showEditor(next: typeof editor) {
    setEditor(next);
    setError("");
    setStatus("");
  }

  async function submit(action: () => Promise<void>) {
    setPending(true);
    setError("");
    setStatus("");
    try {
      await action();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Не удалось выполнить действие.");
    } finally {
      setPending(false);
    }
  }

  function saveEvent(event: EventInput) {
    const current = editor === "new" ? null : editor;
    void submit(async () => {
      const path = current ? `/api/admin/events/${current.slug}` : "/api/admin/events";
      const result = await write<{ event: Show }>(path, current ? "PATCH" : "POST",
        current ? { ...event, version: current.version } : event);
      setEvents(rows => current ? rows.map(row => row.slug === current.slug ? result.event : row) : [...rows, result.event]);
      setEditor(null);
      setStatus(current ? "Изменения сохранены." : "Событие добавлено в афишу.");
    });
  }

  function confirmDelete(event: Show) {
    setRemoving(event);
    setError("");
    setStatus("");
    dialog.current?.showModal();
  }

  function deleteEvent() {
    if (!removing) return;
    void submit(async () => {
      await write<void>(`/api/admin/events/${removing.slug}`, "DELETE", { version: removing.version });
      setEvents(rows => rows.filter(row => row.slug !== removing.slug));
      dialog.current?.close();
      setStatus("Событие удалено.");
    });
  }

  function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void submit(async () => {
      const result = await write<{ settings: SiteSettings }>("/api/admin/settings", "PATCH", {
        heading: form.get("heading"), city: form.get("city"), version: settings.version,
      });
      setSettings(result.settings);
      setStatus("Настройки афиши сохранены.");
    });
  }

  return (
    <main className="shodim-shell admin-main">
      <header className="brand-bar"><Brand />{account}</header>
      <h1>Админ-панель</h1>
      <div className="admin-shortcut"><a href="/">Открыть афишу ↗</a></div>
      <nav className="admin-tabs" aria-label="Разделы админ-панели">
          <button type="button" aria-current={section === "events" ? "page" : undefined} disabled={busy}
            onClick={() => switchSection("events")}>События</button>
          <button type="button" aria-current={section === "settings" ? "page" : undefined} disabled={busy}
            onClick={() => switchSection("settings")}>Настройки афиши</button>
      </nav>

        {section === "events" ? (
          <section aria-labelledby="admin-section-heading">
            <div className="admin-section-heading">
              <h2 id="admin-section-heading">{editor === "new" ? "Новое событие" : editor ? "Редактирование события" : "События"}</h2>
              {!editor && <Button type="button" disabled={busy} onClick={() => showEditor("new")}>Добавить событие</Button>}
            </div>

            {status && <p className="save-status" role="status">{status}</p>}
            {error && !removing && <p className="form-error" role="alert">{error}</p>}
            {editor ? <AdminEventForm key={editor === "new" ? "new" : editor.slug}
              event={editor === "new" ? undefined : editor} pending={busy} onSave={saveEvent} onCancel={() => showEditor(null)} /> :
              events.length ? <ul className="admin-event-list" aria-label="Список событий">
                {events.map(event => (
                  <li key={event.slug} className="admin-event">
                    <img width="80" height="52" src={`/shodim/${event.cover}`} alt="" />
                    <div className="admin-event-copy">
                      <h3>{event.title}</h3>
                      <p>{event.venue} · {formatDate(event.days[0])} · {event.time}</p>
                    </div>
                    <span className="admin-event-price">от {formatPrice(event.price)}</span>
                    <div className="admin-event-actions">
                      <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => showEditor(event)}>Изменить</Button>
                      <Button className="delete-button" type="button" variant="ghost" size="sm" disabled={busy} onClick={() => confirmDelete(event)}>Удалить</Button>
                    </div>
                  </li>
                ))}
              </ul> : <p className="empty">Событий пока нет.</p>}
          </section>
        ) : (
          <section aria-labelledby="admin-section-heading">
            <div className="admin-section-heading"><h2 id="admin-section-heading">Настройки афиши</h2></div>
            {status && <p className="save-status" role="status">{status}</p>}
            {error && <p className="form-error" role="alert">{error}</p>}
            <form key={settings.version} className="shodim-form admin-form" onSubmit={saveSettings}>
              <fieldset disabled={busy} className="form-grid">
                <label className="wide-field">Заголовок афиши<input required name="heading" maxLength={80} defaultValue={settings.heading} /></label>
                <label className="wide-field">Город<input required name="city" maxLength={50} defaultValue={settings.city} /></label>
                <Button className="wide-field" type="submit">{pending ? "Сохраняем…" : "Сохранить настройки"}</Button>
              </fieldset>
            </form>
          </section>
        )}

        <dialog ref={dialog} className="admin-dialog" aria-labelledby="delete-title"
          onCancel={event => { if (pending) event.preventDefault(); }}
          onClose={() => { setRemoving(null); setError(""); }}>
          <h2 id="delete-title">Удалить событие?</h2>
          {removing && <p>«{removing.title}» исчезнет из афиши.</p>}
          {error && removing && <p role="alert" className="form-error">{error}</p>}
          <div className="admin-form-actions">
            <Button variant="outline" type="button" disabled={busy} autoFocus onClick={() => dialog.current?.close()}>Отмена</Button>
            <Button variant="destructive" type="button" disabled={busy} onClick={deleteEvent}>{pending ? "Удаляем…" : "Удалить событие"}</Button>
          </div>
        </dialog>
    </main>
  );
}
