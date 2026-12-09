import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function domainOf(url: string | null | undefined) {
  if (!url) return null;
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

const shortDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });
const longDate = new Intl.DateTimeFormat("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
});
const dateWithYear = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

export function formatShortDate(value: string | Date | null | undefined) {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  const now = new Date();
  return date.getFullYear() === now.getFullYear()
    ? shortDate.format(date)
    : dateWithYear.format(date);
}

export function formatLongDate(value: string | Date | null | undefined) {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return longDate.format(date);
}

export function formatTime(value: string | null | undefined) {
  if (!value) return null;
  const [hours, minutes] = value.split(":").map(Number);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return value;
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

/** `yyyy-mm-dd` for <input type="date">, in the local timezone. */
export function toDateInput(value: string | Date | null | undefined) {
  if (!value) return "";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function fromDateInput(value: string | null | undefined) {
  if (!value) return null;
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}

export function startOfToday() {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
}

export function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export type DueState = "completed" | "overdue" | "today" | "upcoming";

export function dueState(followUp: { completed: boolean; followUpDate: string }): DueState {
  if (followUp.completed) return "completed";
  const date = new Date(followUp.followUpDate);
  const today = startOfToday();
  if (date < today) return "overdue";
  if (isSameDay(date, today)) return "today";
  return "upcoming";
}

export function daysRelative(value: string | Date) {
  const date = typeof value === "string" ? new Date(value) : value;
  const today = startOfToday();
  const target = new Date(date);
  target.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / (24 * 60 * 60 * 1000));
}

export function relativeDueLabel(value: string | Date) {
  const days = daysRelative(value);
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days === -1) return "Yesterday";
  if (days < 0) return `Overdue by ${Math.abs(days)} days`;
  if (days < 7) return `In ${days} days`;
  return formatShortDate(value);
}

export function pluralize(count: number, singular: string, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`;
}

const COMPANY_TINTS = [
  "bg-[#EEEDFD] text-[#554CD6]",
  "bg-[#E8F1FE] text-[#2563C9]",
  "bg-[#E7F6EF] text-[#0E8A5A]",
  "bg-[#FDF4E3] text-[#A9761B]",
  "bg-[#FDEEF3] text-[#B44A70]",
  "bg-[#EEF3F8] text-[#40566B]",
];

export function companyTint(name: string) {
  let hash = 0;
  for (let index = 0; index < name.length; index += 1) {
    hash = (hash * 31 + name.charCodeAt(index)) % 997;
  }
  return COMPANY_TINTS[hash % COMPANY_TINTS.length];
}

export function notifyDataChanged() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("waypoint:data-changed"));
  }
}
