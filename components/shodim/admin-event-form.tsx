"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { ages, covers, genres, type EventInput, type Show } from "@/lib/shodim";

const initialFields = {
  title: "", venue: "", stage: "", description: "", price: "", time: "19:00",
  genre: genres[0], age: ages[0], cover: "placeholder.png",
};

const textFields = [
  ["title", "Название события"], ["venue", "Площадка"], ["stage", "Сцена"],
] as const;

export function AdminEventForm({ event, onSave, onCancel, pending }: {
  event?: Show;
  onSave: (event: EventInput) => void;
  onCancel: () => void;
  pending: boolean;
}) {
  const [fields, setFields] = useState(event ? { ...event, price: String(event.price) } : initialFields);
  const [days, setDays] = useState(event?.days ?? [""]);

  function changeField(name: keyof typeof initialFields, value: string) {
    setFields(current => ({ ...current, [name]: value }));
  }
  function changeText(name: "title" | "venue" | "stage" | "description", event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const input = event.currentTarget;
    input.setCustomValidity(input.value && !input.value.trim() ? "Введи текст. В поле сейчас только пробелы." : "");
    changeField(name, input.value);
  }
  function submit(form: FormEvent<HTMLFormElement>) {
    form.preventDefault();
    onSave({
      title: fields.title, venue: fields.venue, stage: fields.stage, description: fields.description,
      genre: fields.genre, age: fields.age, cover: fields.cover, price: Number(fields.price), time: fields.time, days,
    });
  }

  return (
    <form className="shodim-form admin-form" onSubmit={submit}>
      <fieldset disabled={pending} className="form-grid">
        {textFields.map(([name, label]) => (
          <label key={name} className={name === "title" ? "wide-field" : undefined}>
            {label}<input required maxLength={120} value={fields[name]} onChange={e => changeText(name, e)} />
          </label>
        ))}
        <label>Жанр<select value={fields.genre} onChange={e => changeField("genre", e.target.value)}>
          {genres.map(genre => <option key={genre}>{genre}</option>)}
        </select></label>
        <label>Возраст<select value={fields.age} onChange={e => changeField("age", e.target.value)}>
          {ages.map(age => <option key={age}>{age}</option>)}
        </select></label>
        <label>Цена от, ₽<input type="number" min={1} max={1000000} step={1} required value={fields.price}
          onChange={e => changeField("price", e.target.value)} /></label>
        <label>Время начала<input type="time" required value={fields.time} onChange={e => changeField("time", e.target.value)} /></label>
        <div className="wide-field">
          <h3>Даты показа</h3>
          <div className="date-fields">{days.map((day, index) => (
            <div className="date-field" key={index}>
              <input aria-label={`Дата показа ${index + 1}`} type="date" required min="1000-01-01" max="9999-12-31" value={day}
                onChange={e => setDays(current => current.map((value, position) => position === index ? e.target.value : value))} />
              {days.length > 1 && <Button variant="ghost" type="button" aria-label={`Убрать дату ${index + 1}`}
                onClick={() => setDays(current => current.filter((_, position) => position !== index))}>Убрать</Button>}
            </div>
          ))}</div>
          <Button type="button" variant="outline" size="sm" disabled={days.length >= 30}
            onClick={() => setDays(current => [...current, ""])}>Добавить дату</Button>
        </div>
        <label className="wide-field">Обложка<select value={fields.cover} onChange={e => changeField("cover", e.target.value)}>
          {covers.map(([file, label]) => <option key={file} value={file}>{label}</option>)}
        </select></label>
        <label className="wide-field">Описание<textarea required rows={4} maxLength={2000}
          value={fields.description} onChange={e => changeText("description", e)} /></label>
        <div className="wide-field admin-form-actions">
          <Button type="submit">{pending ? "Сохраняем…" : event ? "Сохранить изменения" : "Создать событие"}</Button>
          <Button type="button" variant="outline" onClick={onCancel}>Отмена</Button>
        </div>
      </fieldset>
    </form>
  );
}
