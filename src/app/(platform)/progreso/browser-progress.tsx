"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BrowserFavorite } from "@/components/learning/browser-favorite";
import { excursion, readJournal, usePersonalData } from "@/components/learning/use-browser-route";
import { personalHistory, sessions, type Listing } from "@/lib/browser-learning";
import { storageMessage } from "@/lib/browser-notebook";
import { notifyReaders, withStorage } from "@/lib/browser-storage";
import { activityKey, type PersonalData } from "@/lib/browser-work";
import { journalSummary } from "@/lib/practice-journal";

const statuses = {
  passed: "Coincide", failed: "Diferencia", error: "Error técnico", cancelled: "Detenido",
  interrupted: "Interrumpido", inconclusive: "Sin veredicto", running: "En curso",
};

function Diary({ mode, data }: { mode: "route" | "training"; data: PersonalData }) {
  const [error, setError] = useState("");
  const goal = data.entries.find(entry => entry.kind === "goal" && entry.mode === mode);
  const attempts = data.attempts.filter(item => item.ref.mode === mode && item.ended &&
    (item.status === "passed" || item.status === "failed")).sort((a, b) => b.ended!.localeCompare(a.ended!));
  const checks = attempts.filter(item => item.purpose === "check");
  const { active } = journalSummary(attempts.map(item => ({
    slug: activityKey(item.ref), at: item.ended!, passed: item.status === "passed",
  })), new Date());
  const passed = checks.filter(item => item.status === "passed").length;
  return <div className="my-4">
    <p>Aciertos: {passed} · Fallos: {checks.length - passed}</p>
    <p>Días de práctica esta semana: {active} (incluye ejemplos)</p>
    <label className="mt-2 block font-bold">Meta semanal de {mode === "route" ? "Rutas" : "Modo infinito"}
      <select className="field mt-1 max-w-48" value={goal?.kind === "goal" ? goal.weekly : 0} onChange={async event => {
        const weekly = Number(event.target.value);
        try {
          await withStorage(db => db.record({ kind: "goal", mode, weekly }));
          setError("");
          notifyReaders();
        } catch (error) { setError(storageMessage(error)); }
      }}>
        <option value={0}>Sin meta</option>
        {[1, 2, 3, 4, 5, 6, 7].map(n => <option key={n} value={n}>{n === 1 ? "1 día" : n + " días"}</option>)}
      </select>
    </label>
    {error && <p role="alert">{error}</p>}
  </div>;
}

function Journal({ data, cards }: { data: PersonalData; cards: Listing[] }) {
  useEffect(() => {
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, []);
  const rows = personalHistory(data, cards);
  const groups = [
    { id: "favoritos", label: "Favoritos", items: rows.filter(row => row.favorite), empty: "Usa la estrella del ejercicio para guardarlo aquí." },
    { id: "apuntes", label: "Apuntes", items: rows.filter(row => row.drafts.some(item => item.note)), empty: "Abre Apuntes en el taller para escribir tu primera nota." },
    { id: "historial", label: "Historial", items: rows, empty: "Aquí aparecerán los ejercicios y retos que abras." },
  ];
  return groups.map(({ id, label, items, empty }) => <section key={id} className="mb-8">
    <h2 className="section-title mb-3 scroll-mt-24" id={id}>{label}</h2>
    {!items.length && <p>{empty}</p>}
    {items.map(row => <article className="border-t py-4" key={row.key}>
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">{row.ref.mode === "training" ? "Modo infinito" : "Rutas"}
            {row.session && (row.session.status === "active" ? " · Actual" : row.session.status === "completed" ? " · Superado" : " · Saltado")}
            {row.opened && " · " + new Date(row.opened).toLocaleString("es")}</p>
          <h3 className="text-xl">{row.href ? <Link className="text-link" prefetch={false} href={row.href}>{row.title}</Link>
            : <>{row.title} · Versión anterior</>}</h3>
        </div>
        {id === "favoritos" && <BrowserFavorite activity={row.ref} active={row.favorite} title={row.title} />}
      </div>
      {id === "apuntes" && row.drafts.map(item => item.note && <p key={item.id} className="mt-2 whitespace-pre-wrap">{item.note}</p>)}
      {id === "historial" && <>
        {!row.href && <p>Ficha retirada. Conservas tu trabajo{row.progress?.firstPass ? " y el aprobado anterior" : ""}.</p>}
        {row.drafts.map((draft, index) => <details key={draft.id}>
          <summary className="cursor-pointer py-2 font-semibold">Borrador {index + 1} · Revisión {draft.revision}</summary>
          {draft.files.map(file => <pre key={file.path} className="code-block">{file.path}{"\n"}{file.content}</pre>)}
          <p className="whitespace-pre-wrap">{draft.note}</p>
        </details>)}
        {row.attempts.map(item => <details key={item.id}>
          <summary className="cursor-pointer py-2">{item.purpose === "example" ? "Prueba" : "Comprobación"} · {statuses[item.status]} · {new Date(item.started).toLocaleString("es")}</summary>
          {item.files.map(file => <pre key={file.path} className="code-block">{file.path}{"\n"}{file.content}</pre>)}
        </details>)}
      </>}
    </article>)}
  </section>);
}

export function BrowserProgress({ cards }: { cards: Listing[] }) {
  const data = usePersonalData(readJournal);
  const { steps, done, summary } = excursion(data && { progress: data.progress, started: new Set() });
  const training = sessions(data?.entries ?? []);
  return <div className="page-container wrap-anywhere">
    <p className="text-sm font-bold text-primary-text">Python · Prueba local</p>
    <h1 className="page-title">Progreso</h1>
    <p className="my-4">Solo la excursión registra aprobados. El diagnóstico queda fuera de tus estadísticas.</p>
    <div className="mb-8 grid gap-6 md:grid-cols-2">
      <section>
        <h2 className="section-title">Rutas · La excursión</h2>
        <p>{summary}</p>
        <progress className="w-full accent-primary" max={steps.length} value={done} aria-label="Progreso de la excursión" />
        {steps.map(({ slug, title, progress, href, solved }) => <div key={slug} className="border-b py-3">
          <h3 className="text-xl"><Link prefetch={false} href={href} className="text-link">{title}</Link></h3>
          <p>{solved ? progress?.assisted ? "Superado con ayuda" : "Superado sin ayuda" : "Pendiente"} · Intentos evaluados {progress?.checks ?? 0}</p>
        </div>)}
        {data && <Diary mode="route" data={data} />}
      </section>
      <section>
        <h2 className="section-title">Modo infinito</h2>
        <p>Prácticas: {training.length} · Saltadas: {training.filter(item => item.status === "skipped").length}</p>
        <Link className="text-link" prefetch={false} href="/entrenamiento">Ir a Modo infinito</Link>
        {data && <Diary mode="training" data={data} />}
      </section>
    </div>
    {data && <Journal data={data} cards={cards} />}
  </div>;
}
