"use client";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { exerciseHref } from "@/lib/path-navigation";
import { journalKey, journalSummary, type JournalEntry } from "@/lib/practice-journal";
import type { Language } from "@/lib/types";
import { Disclosure } from "@/components/arc/disclosure";

type Props = {
  userId: string; language: Language; entries: JournalEntry[];
  exercises: { title: string; slug: string; solved: boolean }[];
};
const subscribe = () => () => {};
const dateFormat = new Intl.DateTimeFormat("es", { day: "numeric", month: "short", timeZone: "UTC" });

export function PracticeJournal(props: Props) {
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  return ready ? <Journal key={journalKey(props.userId, props.language)} {...props} /> : null;
}

function read(key: string) {
  try { return localStorage.getItem(key); } catch { return null; }
}

function Journal({ userId, language, entries, exercises }: Props) {
  const key = journalKey(userId, language);
  const [goal, setGoal] = useState(() => {
    const value = Number(read(key));
    return Number.isInteger(value) && value >= 1 && value <= 7 ? value : 0;
  });
  const [error, setError] = useState(false);
  const [notes, setNotes] = useState<{ title: string; slug: string; text: string }[]>([]);
  const { active, days, attempts, session } = journalSummary(entries, new Date());
  function updateGoal(value: number) {
    setGoal(value);
    try {
      if (value) localStorage.setItem(key, String(value));
      else localStorage.removeItem(key);
      setError(false);
    } catch { setError(true); }
  }
  return <section className="progress-section" aria-labelledby="journal-heading">
    <h2 className="progress-section-title" id="journal-heading">Diario de práctica</h2>
    <div className="my-5 grid min-w-0 gap-8 md:grid-cols-2">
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
        <label className="field-label">Objetivo semanal en este navegador
          <select className="field mt-1" value={goal} onChange={event => updateGoal(Number(event.target.value))}>
            <option value={0}>Sin objetivo</option>
            {[1,2,3,4,5,6,7].map(n => <option key={n} value={n}>{n} {n === 1 ? "día" : "días"} por semana</option>)}
          </select>
        </label>
        <p className="mt-2 text-sm" role="status">Esta semana · {active} {goal ? "de " + goal : ""} {(goal || active) === 1 ? "día" : "días"} de práctica. {goal > 0 && active >= goal && "¡Objetivo alcanzado!"}</p>
        {error && <p role="alert">No se pudo guardar el objetivo en este navegador.</p>}
      </div>
      <div className="min-w-0">
        <h3 className="font-bold">Sesión más reciente</h3>
        {entries.length ? <>
          <p className="my-2 text-sm">{new Date(entries[0].at).toLocaleString("es", { dateStyle: "medium", timeStyle: "short" })} · {attempts} {attempts === 1 ? "ejecución" : "ejecuciones"}</p>
          <ul className="divide-y divide-border-soft">{session.map(({ slug, passed }) => {
            const exercise = exercises.find(e => e.slug === slug);
            return exercise && <li key={slug} className="py-3"><Link className="text-link" href={exerciseHref(slug, language)}>{exercise.title}</Link>
              <p className="text-sm text-muted-foreground">{passed ? "Comprobación superada" : exercise.solved ? "Repaso" : "Para retomar"}</p></li>;
          })}</ul>
          <p className="text-xs leading-5 text-muted-foreground">Una pausa de 30 minutos separa dos sesiones. Solo cuentan las comprobaciones completas para resolver un ejercicio.</p>
        </> : <p className="mt-2 text-sm">Tu primera ejecución aparecerá aquí.</p>}
      </div>
    </div>
    <Disclosure title="Mi cuaderno" onOpenChange={open => {
      if (open) setNotes(exercises.flatMap(({ title, slug }) => {
        const text = read(journalKey(userId, language, slug));
        return text ? [{ title, slug, text }] : [];
      }));
    }}>
      {notes.length ? notes.map(({ title, slug, text }) => <article key={slug} className="border-b py-3">
        <Link className="text-link" href={exerciseHref(slug, language)}>{title}</Link>
        <p className="mt-2 whitespace-pre-wrap wrap-anywhere">{text}</p>
      </article>) : <p>Aquí aparecerán las notas que escribas en el taller desde este navegador.</p>}
    </Disclosure>
  </section>;
}
