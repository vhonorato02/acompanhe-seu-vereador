import { LONG_MONTHS, MONTHS } from "@/lib/content/calendar";
const dateTime = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: "America/Sao_Paulo",
});
const number = new Intl.NumberFormat("pt-BR");

export function publicationDate(value: string): string {
  const [a, m, day] = value.slice(0, 10).split("-");
  return `${day}/${m}/${a}`;
}

export function collectionDay(iso: string): string {
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "America/Sao_Paulo" }).format(new Date(iso));
}

export function shortDate(value: string): string {
  const [a, m, d] = value.slice(0, 10).split("-");
  return `${Number(d)} ${MONTHS[Number(m) - 1] ?? m} ${a}`;
}

export function weekdayName(day: string): string {
  const dt = new Date(`${day}T12:00:00Z`);
  const week = new Intl.DateTimeFormat("pt-BR", { weekday: "long", timeZone: "UTC" }).format(dt);
  const [, m, d] = day.split("-");
  const s = `${week.replace("-feira", "")}, ${Number(d)} de ${LONG_MONTHS[Number(m) - 1]}`;
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function monthName(m: number, long = false): string {
  return (long ? LONG_MONTHS : MONTHS)[m - 1] ?? String(m);
}

export function formatCollectionDate(iso: string): string {
  return dateTime.format(new Date(iso));
}

export function n(x: number): string {
  return number.format(x);
}

export function plural(x: number, singular: string, many: string): string {
  return `${n(x)} ${x === 1 ? singular : many}`;
}

export function longDate(day: string): string {
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${day}T12:00:00Z`));
}

export function displayHost(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

export function monthYear(day: string): string {
  const [a, m] = day.split("-");
  return `${monthName(Number(m), true)} de ${a}`;
}
