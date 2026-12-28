"use client";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowLeft, ArrowRight, NotebookPen, Pencil, Plus } from "lucide-react";
import { Notebook } from "@/components/practice/notebook";
import { Button } from "@/components/ui/button";
import { exerciseHref } from "@/lib/path-navigation";
import { journalKey } from "@/lib/practice-journal";
import type { Language } from "@/lib/types";

type Exercise = { title: string; slug: string; pathSlug?: string };
type Props = { userId: string; language: Language; exercises: Exercise[] };
const subscribe = () => () => {};
const initialChoices = 4;
const moreChoices = 10;

export function Notes(props: Props) {
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  const [editing, setEditing] = useState<Exercise | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  return <div className="page-container max-w-4xl" id="apuntes">
    <Link className="text-link" href="/progreso"><ArrowLeft size={16} />Progreso</Link>
    <h1 tabIndex={-1} ref={heading} className="page-title mt-4">Apuntes</h1>
    <p className="mt-3 max-w-prose text-muted-foreground">Anota lo que aprendiste en un ejercicio de Rutas o un error que quieras evitar.</p>
    <div className="mt-7 border-t border-border pt-6">
      {ready && (editing ? <>
        <h2 className="progress-section-title mb-5">{editing.title}</h2>
        <Notebook userId={props.userId} language={props.language} slug={editing.slug}
          onDone={() => { setEditing(null); heading.current?.focus(); }} />
      </> : <NoteList {...props} edit={setEditing} />)}
    </div>
    <p className="mt-8 max-w-prose text-sm text-muted-foreground">Los apuntes se guardan para tu cuenta en este navegador. Si borras sus datos, perderás los apuntes. Evita anotar datos privados en equipos compartidos.</p>
  </div>;
}

function readNotes({ exercises, userId, language }: Props) {
  try {
    return exercises.flatMap(exercise => {
      const text = localStorage.getItem(journalKey(userId, language, exercise.slug));
      return text ? [{ ...exercise, text }] : [];
    });
  } catch { return null; }
}

function searchable(text: string) {
  return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
}

function NoteList({ edit, exercises, userId, language }: Props & { edit: (exercise: Exercise) => void }) {
  const [notes, setNotes] = useState(() => readNotes({ exercises, userId, language }));
  const [adding, setAdding] = useState(false);
  const [limit, setLimit] = useState(initialChoices);
  const [filter, setFilter] = useState("");
  const search = useRef<HTMLInputElement>(null);
  useEffect(() => {
    function sync(event: StorageEvent) {
      if (event.key === null || event.key.startsWith("itera:journal:")) {
        setNotes(readNotes({ exercises, userId, language }));
      }
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [exercises, userId, language]);

  if (!notes) return <p role="alert">No se pudieron leer los apuntes. Revisa los permisos de almacenamiento de este navegador.</p>;
  if (!exercises.length) return <p>Cuando haya ejercicios disponibles, podrás escribir un apunte para cada uno.</p>;

  const choosing = adding || !notes.length;
  const query = searchable(filter.trim());
  const matches = notes.filter(({ title, text }) => searchable(title + " " + text).includes(query));
  const choices = query ? exercises.filter(({ title }) => searchable(title).includes(query)) : exercises;
  return <>
    {choosing && <h2 className="progress-section-title">Elige un ejercicio</h2>}
    {!notes.length && <p className="mt-2 flex max-w-prose gap-3 text-muted-foreground">
      <NotebookPen className="mt-0.5 size-5 shrink-0 text-primary-text" aria-hidden="true" />
      Por ejemplo, «Para sumar precios, empiezo con el total en cero».
    </p>}
    <div className="mt-4 flex flex-wrap items-end gap-3">
      <label className="block min-w-0 flex-[1_1_16rem] text-sm font-medium text-muted-foreground">{choosing ? "Buscar un ejercicio" : "Buscar en mis apuntes"}
        <input ref={search} type="search" className="field mt-1" value={filter} onChange={event => {
          setFilter(event.target.value);
          setLimit(initialChoices);
        }} placeholder={choosing ? "Título del ejercicio" : "Título o texto del apunte"} />
      </label>
      {notes.length > 0 && <Button type="button" variant={adding ? "outline" : "default"} onClick={() => {
        setAdding(!adding);
        setFilter("");
        setLimit(initialChoices);
        search.current?.focus();
      }}>{adding ? "Volver a mis apuntes" : <><Plus />Nuevo apunte</>}</Button>}
    </div>
    {choosing ? <><ul className="mt-2 divide-y divide-border-soft">
      {choices.slice(0, limit).map((exercise, index) => <li key={exercise.slug}>
        <button type="button" autoFocus={index === limit - moreChoices} className="flex min-h-14 w-full items-center justify-between gap-4 py-3 text-left font-bold hover:text-primary-text"
          onClick={() => edit(exercise)}>
          {exercise.title}
          <span className="flex shrink-0 items-center gap-2 text-sm text-primary-text">
            {notes.some(note => note.slug === exercise.slug) ? "Editar" : "Escribir"}<Pencil size={15} aria-hidden="true" />
          </span>
        </button>
      </li>)}
    </ul>
      {choices.length > limit && <button type="button" className="text-link min-h-11" onClick={() => setLimit(limit + moreChoices)}>Ver más ejercicios</button>}
    </> : matches.map(({ title, slug, text, pathSlug }) => <article key={slug} className="border-b border-border-soft py-5">
      <h2 className="exercise-row-title">{title}</h2>
      <p className="my-2 max-w-prose whitespace-pre-wrap wrap-anywhere">{text}</p>
      <div className="flex flex-wrap items-center gap-x-6">
        <button type="button" className="text-link min-h-11" onClick={() => edit({ title, slug, pathSlug })}>
          <Pencil size={15} aria-hidden="true" />Editar apunte<span className="sr-only"> de {title}</span>
        </button>
        <Link className="text-link min-h-11" href={exerciseHref(slug, language, pathSlug)}>Abrir ejercicio<span className="sr-only"> {title}</span><ArrowRight size={16} /></Link>
      </div>
    </article>)}
    {!(choosing ? choices : matches).length && <p className="mt-4" role="status">Sin coincidencias.</p>}
  </>;
}
