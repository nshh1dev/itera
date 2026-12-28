"use client";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { exerciseHref } from "@/lib/path-navigation";
import { goalKey, journalKey, journalSummary, type JournalEntry } from "@/lib/practice-journal";
import type { Language } from "@/lib/types";
import { Progress } from "@/components/arc/progress";

type Props = {
  userId: string; language: Language;
  activity: { routes: JournalEntry[]; practices: (JournalEntry & { title: string })[] };
  exercises: { title: string; slug: string; solved: boolean }[];
};
const subscribe = () => () => {};
const dateFormat = new Intl.DateTimeFormat("es", { day: "numeric", month: "short", timeZone: "UTC" });

export function PracticeJournal(props: Props) {
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  return <section className="progress-section" aria-labelledby="journal-heading">
    <h2 className="progress-section-title scroll-mt-24" id="journal-heading">Diario de práctica</h2>
    {ready && <Journal key={journalKey(props.userId, props.language)} {...props} />}
  </section>;
}

function read(key: string) {
  try { return localStorage.getItem(key); } catch { return null; }
}

function readGoal(key: string) {
  const value = Number(read(key));
  return Number.isInteger(value) && value >= 1 && value <= 7 ? value : 0;
}

function Journal(props: Props) {
  const [training, setTraining] = useState(false);
  return <>
    <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Objetivo de práctica">
      {["Rutas", "Modo infinito"].map((name, index) => <button key={name}
        type="button" aria-pressed={training === !!index} onClick={() => setTraining(!!index)}
        className="min-h-11 rounded-xl px-4 font-bold aria-pressed:bg-selection aria-pressed:text-primary-text">{name}</button>)}
    </div>
    <Calendar key={training ? "training" : "routes"} {...props} training={training} />
  </>;
}

function Calendar({ userId, language, activity, exercises, training }: Props & { training: boolean }) {
  const entries = training ? activity.practices : activity.routes;
  const key = goalKey(userId, language, training);
  const [goal, setGoal] = useState(() => readGoal(key));
  const [error, setError] = useState(false);
  useEffect(() => {
    function sync(event: StorageEvent) {
      if (event.key === key || event.key === null) {
        setGoal(readGoal(key));
        setError(false);
      }
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [key]);
  const { active, days, attempts, session } = journalSummary(entries, new Date());
  function updateGoal(value: number) {
    try {
      if (value) localStorage.setItem(key, String(value));
      else localStorage.removeItem(key);
      setGoal(value);
      setError(false);
    } catch { setError(true); }
  }
  return <div className="my-5 grid min-w-0 gap-8 md:grid-cols-2">
      <div className="min-w-0">
        <h3 className="font-bold">Últimas cuatro semanas</h3>
        <p className="text-sm text-muted-foreground">Del {dateFormat.format(days[0].date)} al {dateFormat.format(days[27].date)} · Días con ejecuciones</p>
        <ol className="my-3 grid grid-cols-7 gap-1 text-center text-sm" aria-label="Calendario de actividad">
          {["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"].map(label => <li key={label} aria-hidden="true">{label}</li>)}
          {days.map(({ date, count, today, future }) => {
            const description = dateFormat.format(date) + (future ? "" : " · " + count + (count === 1 ? " ejecución" : " ejecuciones"));
            return <li key={date} title={description} aria-current={today ? "date" : undefined}
              className={`rounded-md py-2 tabular-nums ${today ? "ring-2 ring-primary-text" : ""} ${count ? "bg-selection font-bold text-primary-text underline underline-offset-4" : "text-muted-foreground"}`}>
              <span aria-hidden="true">{future ? "·" : new Date(date).getUTCDate()}</span><span className="sr-only">{description}</span>
            </li>;
          })}
        </ol>
        <label className="field-label">Objetivo semanal en este navegador · {training ? "Modo infinito" : "Rutas"}
          <select className="field mt-1" value={goal} onChange={event => updateGoal(Number(event.target.value))}>
            <option value={0}>Sin objetivo</option>
            {[1,2,3,4,5,6,7].map(n => <option key={n} value={n}>{n} {n === 1 ? "día" : "días"} por semana</option>)}
          </select>
        </label>
        <p className="mt-2 text-sm" role="status">Esta semana · {active} {goal ? "de " + goal : ""} {(goal || active) === 1 ? "día" : "días"} de práctica. {goal > 0 && active >= goal && "¡Objetivo alcanzado!"}</p>
        {!!goal && <Progress className="my-2" label="Días de práctica esta semana" max={goal} value={active} />}
        <p className="text-xs text-muted-foreground">Cada modo tiene su meta. Cuenta un día si terminas al menos una ejecución, incluidos los ejemplos.</p>
        {error && <p role="alert">No se pudo guardar el objetivo en este navegador.</p>}
      </div>
      <div className="min-w-0">
        <h3 className="font-bold">Sesión más reciente</h3>
        {entries.length ? <>
          <p className="my-2 text-sm">{new Date(entries[0].at).toLocaleString("es", { dateStyle: "medium", timeStyle: "short" })} · {attempts} {attempts === 1 ? "ejecución" : "ejecuciones"}</p>
          <ul className="divide-y divide-border-soft">{session.map(({ slug, passed }) => {
            if (training) return <li key={slug} className="py-3">
              <Link className="text-link" href={`/progreso/entrenamiento?practica=${encodeURIComponent(slug)}`}>{activity.practices.find(item => item.slug === slug)?.title}</Link>
              <p className="text-sm text-muted-foreground">{passed ? "Comprobación superada" : "Ver en el historial de entrenamiento"}</p>
            </li>;
            const exercise = exercises.find(e => e.slug === slug);
            return exercise && <li key={slug} className="py-3"><Link className="text-link" href={exerciseHref(slug, language)}>{exercise.title}</Link>
              <p className="text-sm text-muted-foreground">{passed ? "Comprobación superada" : exercise.solved ? "Repaso" : "Para retomar"}</p></li>;
          })}</ul>
          <p className="text-xs leading-5 text-muted-foreground">Una pausa de 30 minutos separa dos sesiones. Solo cuentan las comprobaciones completas para resolver un ejercicio.</p>
        </> : <p className="mt-2 text-sm">Tu primera ejecución aparecerá aquí.</p>}
      </div>
    </div>;
}
