"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { ArrowLeft, ArrowRight, Infinity as InfinityIcon, Shuffle, Star } from "lucide-react";
import { allChallenges, modes, topics, type Adjustment, type ChallengeRef, type DrawSource, type Filters } from "@/lib/training";
import { levelNames, levels } from "@/lib/types";
import { previewConcepts, proposeTraining } from "@/server/training/draw";
import { acceptTraining } from "@/server/training/actions";
import { Landscape } from "./landscape";
import { Concepts } from "./practice/study-help";
import { Statement } from "./practice/statement";
import { Button } from "./ui/button";

type Proposal = Awaited<ReturnType<typeof proposeTraining>>;
const changed = "El reto cambió o ya no está disponible. Recarga para recuperar el actual.";

function savedFilters(key: string): Filters {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? "null");
    if (value && (value.level === "" || levels.includes(value.level))
      && (value.family === "" || typeof value.family === "string" && Object.hasOwn(topics, value.family))
      && (value.mode === "" || modes.includes(value.mode))) {
      return { level: value.level, family: value.family, mode: value.mode };
    }
  } catch { /* El sorteo también funciona sin almacenamiento local. */ }
  return allChallenges;
}

export function TrainingPreview({ source, backHref, returnToWorkshop, clearPreview, onConfirming }: {
  source: DrawSource; backHref: string; returnToWorkshop?: () => void; clearPreview?: string;
  onConfirming?: (confirming: boolean) => void;
}) {
  const router = useRouter();
  const key = "itera:training-filters:" + source.userId;
  const [filters, setFilters] = useState<Filters>(allChallenges);
  const [proposal, setProposal] = useState<Proposal>(null);
  const [favorite, setFavorite] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [pending, start] = useTransition();
  const [accepting, setAccepting] = useState(false);
  const latestDraw = useRef(0);
  const recent = useRef<ChallengeRef[]>([]);
  const started = useRef(false);
  const item = proposal?.item;

  function draw(selection: Filters, adjustment: Adjustment = "auto") {
    const request = ++latestDraw.current;
    setError("");
    setNotice("");
    setFilters(selection);
    start(async () => {
      try {
        const result = await proposeTraining({ source, filters: selection, proposals: recent.current, adjustment });
        if (request !== latestDraw.current) return;
        if (!result) { setProposal(null); setError(changed); return; }
        if (!result.item && adjustment !== "auto") {
          setNotice("No hay un reto " + (adjustment === "easier" ? "más fácil" : "más difícil") + " con estos filtros. Puedes ampliarlos.");
          return;
        }
        if (result.item) recent.current = [result.item.ref, ...recent.current].slice(0, 3);
        setFavorite(false);
        setProposal(result);
      } catch {
        if (request !== latestDraw.current) return;
        setProposal(null);
        setError("No se pudo sortear el reto. Vuelve a intentarlo.");
      }
    });
  }

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    draw(savedFilters(key));
    // La preselección se inicia una vez al abrir. Solo una acción vuelve a sortear.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function accept() {
    if (!item || pending || accepting) return;
    setAccepting(true);
    onConfirming?.(true);
    setError("");
    start(async () => {
      try {
        if (!await acceptTraining({ source, ref: item.ref, favorite })) {
          setError(changed);
          setAccepting(false);
          onConfirming?.(false);
          return;
        }
        try { localStorage.setItem(key, JSON.stringify(filters)); } catch { /* La sesión ya está guardada. */ }
        if (clearPreview) router.replace(clearPreview);
        else router.refresh();
      } catch {
        setError("No se pudo confirmar el reto. Recarga para comprobar qué quedó guardado.");
        setAccepting(false);
        onConfirming?.(false);
      }
    });
  }

  const busy = accepting || pending;
  const filtersPanel = <fieldset disabled={accepting} className="border-y border-border pt-3 pb-2">
    <legend className="sr-only">Filtros del sorteo</legend>
    <div className="grid gap-3 sm:grid-cols-3">
      <label className="min-w-0 text-sm font-bold">Nivel
        <select className="field mt-1 font-normal" value={filters.level}
          onChange={e => draw({ ...filters, level: e.target.value as Filters["level"] })}>
          <option value="">Todos los niveles</option>
          {levels.map(level => <option key={level} value={level}>{levelNames[level]}</option>)}
        </select>
      </label>
      <label className="min-w-0 text-sm font-bold">Tema
        <select className="field mt-1 font-normal" value={filters.family}
          onChange={e => draw({ ...filters, family: e.target.value })}>
          <option value="">Todos los temas</option>
          {Object.entries(topics).map(([id, title]) => <option key={id} value={id}>{title}</option>)}
        </select>
      </label>
      <label className="min-w-0 text-sm font-bold">Modalidad
        <select className="field mt-1 font-normal" value={filters.mode}
          onChange={e => draw({ ...filters, mode: e.target.value as Filters["mode"] })}>
          <option value="">Todas</option>
          {modes.map(mode => <option key={mode}>{mode}</option>)}
        </select>
      </label>
    </div>
    <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 text-sm">
      <span role="status">{accepting ? "Guardando reto…" : pending ? "Preparando reto…" : proposal && (proposal.count === 1 ? "Una sola opción" : proposal.count + " opciones")}</span>
      <Button size="sm" variant="ghost" onClick={() => draw(allChallenges)}>Quitar filtros</Button>
    </div>
  </fieldset>;

  const content = <div className="space-y-4 wrap-anywhere">
    {filtersPanel}
    <div aria-live="polite">
      {item && proposal && <>
        <p className="text-sm font-bold text-primary-text">{levelNames[item.level]} · {topics[item.family]} · {item.mode}
          {item.variant && " · Variante"}{proposal.review && " · Repaso"}</p>
        <h2 className="mt-1 font-(family-name:--book) text-2xl font-semibold tracking-tight sm:text-3xl">{item.title}</h2>
        {proposal.contexts === 1 && proposal.count > 1 && <p className="mt-2 text-sm">Estas opciones son variantes del mismo problema. Amplía los filtros para cambiar de contexto.</p>}
        {proposal.repeat && <p className="mt-2">Es el reto actual. Puedes repetirlo desde cero o ampliar los filtros.</p>}
      </>}
      {proposal && !item && <p>No hay retos con esta combinación. Cambia un filtro o quítalos para volver a sortear.</p>}
      {notice && <p className="mt-2 text-sm text-primary-text">{notice}</p>}
      {error && <p role="alert">{error}</p>}
    </div>
    {item && <>
      <div className="flex flex-wrap items-center gap-2">
        <Button disabled={busy} onClick={accept}>{proposal?.repeat ? "Repetir reto" : returnToWorkshop ? "Confirmar cambio" : "Empezar reto"}<ArrowRight /></Button>
        {proposal?.canRedraw && <Button disabled={busy} variant="outline" onClick={() => draw(filters)}><Shuffle />Otro reto</Button>}
        <Button disabled={busy} variant="ghost" size="icon" aria-pressed={favorite} aria-label="Guardar en favoritos al empezar"
          onClick={() => setFavorite(!favorite)}><Star className={favorite ? "fill-current" : ""} /></Button>
        <div className="flex flex-wrap items-center gap-1 sm:ml-auto">
          <Button disabled={busy} size="sm" variant="secondary" onClick={() => draw(filters, "easier")}>Más fácil</Button>
          <Button disabled={busy} size="sm" variant="secondary" onClick={() => draw(filters, "harder")}>Más difícil</Button>
        </div>
      </div>
      <div className="workspace-reference">
        <Concepts key={item.ref.challengeId} load={() => previewConcepts(item.ref)} />
      </div>
      <Statement id="preview-statement" text={item.task} inlineCode />
    </>}
    <p className="text-sm text-muted-foreground">Al empezar se guardan los filtros para tu cuenta en este navegador. {returnToWorkshop && "El reto anterior queda en tu historial."}</p>
    {returnToWorkshop && <Button disabled={accepting} variant="ghost" onClick={returnToWorkshop}><ArrowLeft />Volver a mi reto</Button>}
  </div>;

  if (returnToWorkshop) return content;
  return <main id="main-content" className="mx-auto max-w-3xl px-4 py-5 sm:px-8">
    <Link href={backHref} className="text-link min-h-11"><ArrowLeft size={16} />Volver</Link>
    <div className="my-4 h-24 overflow-hidden rounded-2xl sm:h-36"><Landscape night /></div>
    <h1 className="mb-4 flex items-center gap-2 font-bold text-primary-text"><InfinityIcon aria-hidden="true" />Modo infinito · Vista previa</h1>
    {content}
  </main>;
}
