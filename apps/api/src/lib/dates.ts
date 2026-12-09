export function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function endOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

export function startOfToday(): Date {
  return startOfDay(new Date());
}

export function endOfToday(): Date {
  return endOfDay(new Date());
}

export function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

export function monthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export function monthLabel(date: Date): string {
  return date.toLocaleString("en-US", { month: "short" });
}

/** Returns the first day of the month `monthsAgo` months before `from`. */
export function monthsAgo(from: Date, monthsAgo: number): Date {
  return new Date(from.getFullYear(), from.getMonth() - monthsAgo, 1);
}

export function lastNMonths(n: number): Date[] {
  const now = new Date();
  return Array.from({ length: n }, (_, index) => monthsAgo(now, n - 1 - index));
}
