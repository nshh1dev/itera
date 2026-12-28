"use client";
import Link from "next/link";
import { changedLines } from "@/lib/attempt-diff";
import { useState, useSyncExternalStore } from "react";
import { ChevronDown, ArrowRight } from "lucide-react";
import { getExerciseAttempts } from "@/server/practice/actions";
import { Disclosure } from "@/components/arc/disclosure";
import { Button } from "@/components/ui/button";
import type { Language } from "@/lib/types";
import { exerciseHref } from "@/lib/path-navigation";
import { FailedCheck } from "./check-breakdown";

const subscribe = () => () => {};
const dateFormat = new Intl.DateTimeFormat("es", { dateStyle: "medium", timeStyle: "short" });
const dateLabel = (value: string) => dateFormat.format(new Date(value));

type Attempts = Awaited<ReturnType<typeof getExerciseAttempts>>["entries"];
function AttemptDiff({ entries }: { entries: Attempts }) {
  const [before, setBefore] = useState(1);
  const [after, setAfter] = useState(0);
  const files = (attempt: Attempts[number]) => new Map((attempt.files ?? [{ path: "Código", content: attempt.code }]).map(file => [file.path, file.content]));
  const a = files(entries[before]), b = files(entries[after]);
  const changes = [...new Set([...a.keys(), ...b.keys()])].flatMap(path => {
    const lines = changedLines(a.get(path) ?? "", b.get(path) ?? "");
    if (!a.has(path)) lines.unshift("+ Archivo nuevo");
    if (!b.has(path)) lines.unshift("− Archivo retirado");
    return lines.length ? [{ path, lines }] : [];
  });
  return <div className="grid min-w-0 gap-3 py-3 text-sm">
    <div className="grid gap-2 sm:grid-cols-2">
      {["Antes (−)", "Después (+)"].map((label, i) => <label key={label} className="min-w-0">{label}
        <select className="field" value={i ? after : before} onChange={e => (i ? setAfter : setBefore)(Number(e.target.value))}>
          {entries.map((entry, n) => <option key={entry.id} value={n}>#{n + 1} · {new Date(entry.createdAt).toLocaleString("es")} · v{entry.variant.version.number}</option>)}
        </select>
      </label>)}
    </div>
    <p role="status">{before === after ? "Elige dos intentos distintos." : changes.length ? "Cada número indica la línea en su versión." : "El código coincide."}</p>
    {changes.map(({ path, lines }) => <div key={path} className="min-w-0"><h3 className="font-bold">{path}</h3>
      <pre tabIndex={0} className="code-block max-h-72 overflow-auto">{lines.join("\n")}</pre></div>)}
  </div>;
}

export function ExerciseHistory({ userId, exerciseId, title, slug, pathSlug, language, solved, count, date, lastResult }: { userId: string; exerciseId: string; title: string; slug: string; pathSlug?: string; language: Language; solved: boolean; count: number; date: string; lastResult: string }) {
  const [open, setOpen] = useState(false);
  const [entries, setEntries] = useState<Attempts>([]);
  const [more, setMore] = useState(true);
  const [page, setPage] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function load() {
    if (busy) return;
    setBusy(true); setError("");
    try {
      const response = await getExerciseAttempts({ expectedUserId: userId, exerciseId, language, page });
      if ("error" in response) setError(response.error ?? "No se pudo cargar el historial.");
      else { setEntries(previous => [...previous, ...response.entries]); setMore(response.more); setPage(previous => previous + 1); }
    } catch { setError("No se pudo cargar el historial. Vuelve a intentarlo."); }
    finally { setBusy(false); }
  }
  const contentId = `history-${exerciseId}`;
  // Docker y el navegador pueden tener zonas horarias distintas. Hidratar primero el mismo instante en UTC.
  const lastAttempt = useSyncExternalStore(subscribe, () => dateLabel(date), () => `${date.slice(0, 16).replace("T", " ")} UTC`);
  return <article className="py-3">
    <button className="flex min-h-11 w-full items-start gap-3 rounded-lg p-3 text-left hover:bg-selection" aria-expanded={open} aria-controls={contentId} onClick={() => { setOpen(!open); if (!open && !entries.length) void load(); }}>
      <span className="min-w-0 flex-1"><span className="block text-sm font-medium">{title}</span><span className="mt-1 block text-xs text-muted-foreground">{solved ? "Resuelto" : "En progreso"} · {count} {count === 1 ? "intento" : "intentos"}</span><span className="mt-1 block text-xs text-muted-foreground">Último intento · {lastResult}</span><time dateTime={date} className="mt-1 block text-xs text-muted-foreground">{lastAttempt}</time></span><ChevronDown className="mt-1 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    </button>
    <div id={contentId} hidden={!open} className="px-3 pb-3" aria-busy={busy}>
      <Link href={exerciseHref(slug, language, pathSlug)} className="text-link my-3 text-sm">Abrir ejercicio<ArrowRight className="size-4" aria-hidden="true" /></Link>
      <p className="text-xs leading-6 text-muted-foreground">{solved ? "La finalización se conserva aunque un intento posterior falle." : "Ejecutar ejemplos no marca el ejercicio como resuelto."}</p>
      {entries.length > 1 && <Disclosure defer title="Comparar intentos"><AttemptDiff entries={entries} /></Disclosure>}
      {entries.map((entry, index) => <Disclosure key={entry.id} title={<span className="flex flex-wrap gap-x-3 gap-y-1"><span>{entry.mode === "submit" ? "Comprobación" : entry.mode === "tests" ? "Pruebas propias" : entry.mode === "custom" ? "Caso personal" : "Ejemplos"} · {entry.status === "PASSED" ? "Pruebas superadas" : entry.status === "FAILED" ? "Pruebas no superadas" : entry.status === "RUNNING" ? "En evaluación" : "Evaluación interrumpida"}{index === 0 ? " · Último intento" : ""}</span><time dateTime={entry.createdAt} className="text-xs font-normal text-muted-foreground">{dateLabel(entry.createdAt)}</time></span>}>
        <p className="text-sm text-muted-foreground">{entry.status === "ERROR" || entry.status === "RUNNING" ? "Sin resultado definitivo. No suma fallos." : entry.mode === "tests" ? "Archivo de pruebas propias; no acredita el ejercicio" : `${entry.passedCount} de ${entry.totalCount} pruebas superadas`} · Versión {entry.variant.version.number}</p>
        {entry.status === "FAILED" && entry.mode === "submit" && <FailedCheck passed={entry.passedCount} total={entry.totalCount} />}
        {entry.files ? entry.files.map(file => <div key={file.path} className="mt-3"><h3 className="text-xs font-medium">{file.path}</h3><pre className="code-block mt-2" tabIndex={0} aria-label={`Archivo ${file.path} del intento del ${dateLabel(entry.createdAt)}`}><code>{file.content}</code></pre></div>) : <pre className="code-block mt-3" tabIndex={0} aria-label={`Código del intento del ${dateLabel(entry.createdAt)}`}><code>{entry.code}</code></pre>}
      </Disclosure>)}
      {error && <p role="alert" className="my-3 text-sm text-destructive">{error}</p>}
      {busy && <p role="status" className="py-3 text-sm text-muted-foreground">Cargando intentos…</p>}
      {(more || error) && <Button variant="secondary" className="mt-3" disabled={busy} onClick={() => void load()}>{error ? "Reintentar" : "Ver más intentos"}</Button>}
    </div>
  </article>;
}
