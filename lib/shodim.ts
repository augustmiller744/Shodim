export const genres = ["Мюзикл", "Концерт"] as const;
export const ages = ["0+", "6+", "12+", "16+", "18+"] as const;

export const covers = [
  ["sweeney.png", "Суини Тодд"],
  ["soul.png", "Ночной соул"],
  ["jazz.png", "Джаз после шести"],
  ["placeholder.png", "Нейтральная обложка"],
] as const;

export type EventInput = {
  title: string;
  genre: (typeof genres)[number];
  age: (typeof ages)[number];
  venue: string;
  stage: string;
  description: string;
  price: number;
  days: string[];
  time: string;
  cover: string;
};

export type Show = EventInput & { slug: string; version: number; detailCover: string | null };
export type SiteSettings = { heading: string; city: string; version: number };

export function formatPrice(price: number) {
  return new Intl.NumberFormat("ru-RU").format(price) + " ₽";
}

export function formatDate(date: string, options: Intl.DateTimeFormatOptions = { day: "numeric", month: "long" }) {
  return new Intl.DateTimeFormat("ru-RU", { ...options, timeZone: "UTC" })
    .format(new Date(date + "T00:00:00Z"));
}
