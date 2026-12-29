"use client";
import { useEffect, useState } from "react";
import { withStorage, type BrowserStorage } from "@/lib/browser-storage";
import { activityKey } from "@/lib/browser-work";
import { lessonHref, lessonRef, lessons } from "@/lib/browser-route";

const summaryData = (db: BrowserStorage) => db.routeSummary();
export const readJournal = (db: BrowserStorage) => db.snapshot();

export function usePersonalData<T>(load: (db: BrowserStorage) => Promise<T>) {
  const [data, setData] = useState<T | null>();
  useEffect(() => {
    let sequence = 0;
    async function read() {
      const id = ++sequence;
      try {
        const next = await withStorage(async db => {
          await db.recoverInterrupted();
          return load(db);
        });
        if (sequence === id) setData(next);
      } catch { if (sequence === id) setData(null); }
    }
    let channel: BroadcastChannel | undefined;
    try {
      channel = new BroadcastChannel("itera:personal");
      channel.onmessage = read;
    } catch { /* Se actualiza también al volver a la pestaña. */ }
    void read();
    window.addEventListener("itera:personal", read);
    window.addEventListener("focus", read);
    window.addEventListener("pageshow", read);
    return () => {
      sequence++;
      channel?.close();
      window.removeEventListener("itera:personal", read);
      window.removeEventListener("focus", read);
      window.removeEventListener("pageshow", read);
    };
  }, [load]);
  return data;
}

export function useBrowserRoute() {
  const data = usePersonalData(summaryData);
  return { data, ...excursion(data) };
}

export function excursion(data: Pick<Awaited<ReturnType<typeof summaryData>>, "started" | "progress"> | null | undefined) {
  const steps = lessons.map(lesson => {
    const key = activityKey(lessonRef(lesson));
    const progress = data?.progress.find(item => activityKey(item.ref) === key);
    return { ...lesson, href: lessonHref(lesson), solved: !!progress?.firstPass,
      started: data?.started.has(key) || !!progress, progress };
  });
  const current = steps.find(item => item.started && !item.solved) ?? steps.find(item => !item.solved);
  const done = steps.filter(item => item.solved).length;
  const summary = data === null ? "No se pudo leer tu progreso en este navegador."
    : !data ? "Recuperando tu avance…" : `${done} de ${steps.length} ejercicios superados`;
  return { steps, current, done, summary };
}
