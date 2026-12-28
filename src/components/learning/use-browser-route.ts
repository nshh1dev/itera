"use client";
import { useEffect, useState } from "react";
import { openStorage, type BrowserStorage } from "@/lib/browser-storage";
import { activityKey } from "@/lib/browser-work";
import { lessonHref, lessonRef, lessons } from "@/lib/browser-route";

export function useBrowserRoute() {
  const [data, setData] = useState<Awaited<ReturnType<BrowserStorage["routeSummary"]>> | null>();
  useEffect(() => {
    let active = true;
    async function read() {
      try {
        const db = await openStorage();
        try {
          const summary = await db.routeSummary();
          if (active) setData(summary);
        } finally { db.close(); }
      } catch { if (active) setData(null); }
    }
    void read();
    window.addEventListener("focus", read);
    window.addEventListener("pageshow", read);
    return () => {
      active = false;
      window.removeEventListener("focus", read);
      window.removeEventListener("pageshow", read);
    };
  }, []);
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
