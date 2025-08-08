export function todayKey(): string {
  return new Date().toISOString().split("T")[0]; // YYYY-MM-DD
}

export function toDate(key: string): Date {
  const [y, m, d] = key.split("-").map((n) => parseInt(n, 10));
  return new Date(y, m - 1, d);
}

// Lundi début de semaine (ISO)
export function startOfISOWeek(date: Date): Date {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = d.getUTCDay() || 7; // 1..7, 1 = lundi
  if (day > 1) d.setUTCDate(d.getUTCDate() - (day - 1));
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}
export function endOfISOWeek(date: Date): Date {
  const s = startOfISOWeek(date);
  const e = new Date(s);
  e.setUTCDate(e.getUTCDate() + 6);
  return e;
}

// Id semaine "YYYY-Www"
export function weekIdFor(date: Date): string {
  const s = startOfISOWeek(date);
  const year = s.getUTCFullYear();
  const w1 = startOfISOWeek(new Date(Date.UTC(year, 0, 4))); // sem 1 ISO approx
  const diffDays = Math.round((+s - +w1) / 86400000);
  const weekNum = Math.floor(diffDays / 7) + 1;
  return `${year}-W${String(weekNum).padStart(2, "0")}`;
}

export function isWithin(dateKey: string, start: Date, end: Date): boolean {
  const d = toDate(dateKey);
  const ds = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate()));
  const de = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate()));
  return +d >= +ds && +d <= +de;
}
