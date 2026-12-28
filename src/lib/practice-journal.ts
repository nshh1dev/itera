export type JournalEntry = { at: string; slug: string; passed: boolean };

export function journalKey(user: string, language: string, slug?: string) {
  return ["itera", "journal", encodeURIComponent(user), language, slug ? "note:" + encodeURIComponent(slug) : "goal"].join(":");
}

export function goalKey(user: string, language: string, training: boolean) {
  return journalKey(user, language) + (training ? ":training" : "");
}

function localDay(date: Date) {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
}

// El historial llega del más reciente al más antiguo. Se cuentan días locales
// por su fecha de calendario incluso si cambió la hora durante la semana.
export function journalSummary(entries: JournalEntry[], today: Date) {
  const day = 86400000;
  const current = localDay(today);
  const monday = current - ((today.getDay() + 6) % 7) * day;
  const first = monday - 21 * day;
  const counts = new Map<number, number>();
  const session = new Map<string, boolean>();
  let previous: number | undefined;
  let finished = false;
  let attempts = 0;
  for (const entry of entries) {
    const date = new Date(entry.at);
    const stamp = date.getTime();
    const key = localDay(date);
    if (!Number.isFinite(stamp) || key > current) continue;
    counts.set(key, (counts.get(key) ?? 0) + 1);
    if (previous !== undefined && previous - stamp >= 30 * 60 * 1000) finished = true;
    if (finished) continue;
    attempts++;
    session.set(entry.slug, entry.passed || !!session.get(entry.slug));
    previous = stamp;
  }
  const days = Array.from({ length: 28 }, (_, index) => {
    const date = first + index * day;
    return { date, count: counts.get(date) ?? 0, today: date === current, future: date > current };
  });
  const active = days.slice(-7).filter(item => item.count > 0).length;
  return { days, active, attempts, session: Array.from(session, ([slug, passed]) => ({ slug, passed })) };
}
