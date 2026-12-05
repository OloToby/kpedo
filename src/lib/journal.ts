// Règles métier, sans dépendance au navigateur : testables seules.

export type Day = { target: number; count: number };
export type Journal = Record<string, Day>; // clé AAAA-MM-JJ, heure locale

export const MAX_TARGET = 40;

/** Date locale. (toISOString donnerait la date UTC et décalerait la journée.) */
export function dayKey(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function addDays(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}

export function setTarget(j: Journal, key: string, target: number): Journal {
  if (j[key]) return j; // le repère du jour ne se renégocie pas
  const t = Math.round(target);
  if (!Number.isFinite(t) || t < 0 || t > MAX_TARGET) return j;
  return { ...j, [key]: { target: t, count: 0 } };
}

/** On compte tout, y compris au-delà du repère : un journal doit dire vrai. */
export function record(j: Journal, key: string, delta: 1 | -1): Journal {
  const day = j[key];
  if (!day) return j;
  return { ...j, [key]: { ...day, count: Math.max(0, day.count + delta) } };
}

export const kept = (d: Day) => d.count <= d.target;

/** Jours consécutifs tenus. Aujourd'hui non encore ouvert ne casse pas la série. */
export function streak(j: Journal, today: Date): number {
  let cursor = today;
  if (!j[dayKey(cursor)]) cursor = addDays(cursor, -1);
  let n = 0;
  for (let d = j[dayKey(cursor)]; d && kept(d); d = j[dayKey(cursor)]) {
    n++;
    cursor = addDays(cursor, -1);
  }
  return n;
}

export function lastDays(j: Journal, today: Date, n: number) {
  return Array.from({ length: n }, (_, i) => {
    const date = addDays(today, i - n + 1);
    return { date, key: dayKey(date), day: j[dayKey(date)] as Day | undefined };
  });
}

export function average(j: Journal, today: Date, n: number): number | null {
  const filled = lastDays(j, today, n).flatMap((x) => (x.day ? [x.day.count] : []));
  return filled.length ? filled.reduce((a, b) => a + b, 0) / filled.length : null;
}

/** Lecture défensive : une sauvegarde abîmée ne doit pas planter l'application. */
export function parse(raw: string | null): Journal {
  try {
    const data: unknown = JSON.parse(raw ?? "{}");
    if (!data || typeof data !== "object") return {};
    return Object.fromEntries(
      Object.entries(data as Record<string, Day>).filter(
        ([k, v]) => /^\d{4}-\d{2}-\d{2}$/.test(k) && Number.isInteger(v?.target) && Number.isInteger(v?.count) && v.count >= 0,
      ),
    );
  } catch {
    return {};
  }
}

/** Trois semaines d'exemple, en baisse, pour la démonstration. */
export function example(today: Date): Journal {
  const counts = [17, 16, 18, 15, 14, 16, 13, 14, 12, 13, 11, 12, 10, 11, 9, 10, 9, 8, 9, 7];
  return Object.fromEntries(
    counts.map((count, i) => [dayKey(addDays(today, i - counts.length)), { target: i < 7 ? 16 : i < 14 ? 13 : 10, count }]),
  );
}
