import { lessonRef, lessons } from "./browser-route";
import { catalogRef, type BrowserCard } from "./browser-trials";
import { activityKey, type Activity, type PersonalData, type PersonalEntry } from "./browser-work";

export type Listing = Pick<BrowserCard, "id" | "title" | "origin" | "version" | "pathSlug">;
export type Session = Extract<PersonalEntry, { kind: "training" }>;
export const cardRef = (card: Listing) => catalogRef(card.id, card.version, card.origin === "training");
export const visits = (entries: PersonalEntry[]) => entries.filter(entry => entry.kind === "visit")
  .sort((a, b) => b.openedAt.localeCompare(a.openedAt));
export const sessions = (entries: PersonalEntry[]) => entries.filter(entry => entry.kind === "training")
  .sort((a, b) => (b.order ?? 0) - (a.order ?? 0));

// Una revisión editorial equivalente conserva la clave. Si cambia la lógica
// o se retira una versión, solo queda disponible el trabajo personal.
export function destination(ref: Activity, cards: Listing[]) {
  if (ref.mode === "diagnosis") return;
  const lesson = lessons.find(item => activityKey(lessonRef(item)) === activityKey(ref));
  if (lesson) return { title: lesson.title, href: "/ejercicios/" + lesson.slug };
  const item = cards.find(card => card.id === ref.activity && card.origin === ref.mode);
  if (!item) return;
  const expected = cardRef(item);
  const training = ref.mode === "training" && ref.session && ref.session !== "preview";
  if (training) expected.session = ref.session;
  if (activityKey(expected) !== activityKey(ref)) return;
  return { title: item.title, pathSlug: item.pathSlug,
    href: training ? "/entrenamiento#" + encodeURIComponent(ref.session!) : "/ejercicios/" + item.id };
}

export function personalHistory(data: PersonalData, cards: Listing[]) {
  const items = new Map<string, Activity>();
  function group<T extends { ref: Activity }>(values: T[]) {
    const groups = new Map<string, T[]>();
    for (const value of values) {
      const key = activityKey(value.ref);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(value);
    }
    return groups;
  }
  const byDraft = group(data.drafts);
  const byAttempt = group(data.attempts);
  const byEntry = group(data.entries.filter(entry => "ref" in entry));
  const byProgress = group(data.progress);
  for (const item of [...data.entries, ...data.attempts, ...data.progress, ...data.drafts]) {
    if ("ref" in item && item.ref.mode !== "diagnosis") items.set(activityKey(item.ref), item.ref);
  }
  return Array.from(items, ([key, ref]) => {
    const entries = byEntry.get(key) ?? [];
    const visit = entries.find(entry => entry.kind === "visit");
    const favorite = entries.some(entry => entry.kind === "favorite" && entry.active);
    const session = entries.find(entry => entry.kind === "training");
    const drafts = (byDraft.get(key) ?? []).sort((a, b) => b.changed - a.changed);
    const attempts = (byAttempt.get(key) ?? []).sort((a, b) => b.started.localeCompare(a.started));
    const progress = byProgress.get(key)?.[0];
    const target = destination(ref, cards);
    return { key, ref, drafts, attempts, progress, favorite, session, href: target?.href,
      title: target?.title ?? visit?.title ?? ref.activity, opened: visit?.openedAt ?? attempts[0]?.started };
  }).filter(row => row.opened || row.favorite || row.progress || row.drafts.length || row.session)
    .sort((a, b) => (b.opened ?? "").localeCompare(a.opened ?? "") || (b.drafts[0]?.changed ?? 0) - (a.drafts[0]?.changed ?? 0));
}
