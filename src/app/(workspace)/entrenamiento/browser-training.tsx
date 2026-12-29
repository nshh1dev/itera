"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Shuffle } from "lucide-react";
import { Landscape } from "@/components/landscape";
import { BrowserWorkspace } from "@/components/practice/browser-workspace";
import { ShellFrame } from "@/components/shell-frame";
import { TrainingFilters } from "@/components/training-filters";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { cardRef, destination, sessions, type Session } from "@/lib/browser-learning";
import { notifyReaders, withStorage } from "@/lib/browser-storage";
import type { BrowserCard, Trial } from "@/lib/browser-trials";
import { allChallenges, drawChallenge, topics, type Adjustment, type ChallengeRef, type Filters } from "@/lib/training";
import { levelNames } from "@/lib/types";

type BankCard = BrowserCard & { integrity: string };

async function readTrial(card: BankCard) {
  const response = await fetch(`/banco/${card.id}-v${card.version}.json`, {
    credentials: "omit", redirect: "error", integrity: card.integrity, signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error();
  const trial: Trial = await response.json();
  if (trial.slug !== card.id || trial.version !== card.version || trial.pathSlug) throw new Error();
  return trial;
}

type Workshop = { history: Session[]; trial?: Trial; selected?: Session; retired?: boolean };
type PickProps = {
  bank: BankCard[]; workshop: Workshop; open: (next: Workshop) => void; confirming: boolean;
  setConfirming: (busy: boolean) => void;
};

function Picker({ bank, workshop, open, confirming, setConfirming }: PickProps) {
  const { history, selected } = workshop;
  const active = history.find(item => item.status === "active");
  const current = bank.find(card => card.id === workshop.trial?.slug);
  const recent = history.filter(item => destination(item.ref, bank))
    .map(({ ref }) => ({ challengeId: ref.activity, version: ref.version! }));
  const [filters, setFilters] = useState(active?.filters ?? allChallenges);
  const [proposals, setProposals] = useState<ChallengeRef[]>([]);
  const [proposal, setProposal] = useState(() => drawChallenge(bank, filters, current, recent, [], "auto"));
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const { item, count, review } = proposal;

  function draw(next: Filters, adjustment: Adjustment = "auto") {
    const previous = item ? [{ challengeId: item.id, version: item.version }, ...proposals].slice(0, 3) : [];
    const result = drawChallenge(bank, next, current, recent, previous, adjustment);
    setError("");
    if (!result.item && adjustment !== "auto") {
      setNotice("Ya estás en el extremo de dificultad de esta selección. Prueba con otros filtros.");
      return;
    }
    setNotice("");
    setFilters(next);
    setProposals(previous);
    setProposal(result);
  }

  async function accept(card: BankCard, chosen: Filters) {
    setConfirming(true);
    setError("");
    try {
      const trial = await readTrial(card).catch(() => null);
      if (!trial) return setError("No se pudo cargar el reto. Comprueba tu conexión y vuelve a confirmar. Tu práctica no ha cambiado.");
      const ref = { ...cardRef(card), session: crypto.randomUUID() };
      const updated = await withStorage(db => db.acceptTraining(active?.ref, ref, card.title, chosen));
      if (!updated) return setError("El reto cambió en otra pestaña. Recarga para recuperar el actual.");
      const next = sessions(updated);
      window.history.replaceState(window.history.state, "", "/entrenamiento");
      notifyReaders();
      open({ history: next, selected: next.find(item => item.ref.session === ref.session), trial });
    } catch { setError("No se pudo abrir el reto. Recarga para comprobar qué quedó guardado."); }
    finally { setConfirming(false); }
  }
  return <fieldset className="space-y-4 wrap-anywhere" disabled={confirming}>
    <legend className="sr-only">Filtros del sorteo</legend>
    <TrainingFilters filters={filters} draw={draw} />
    <div className="flex flex-wrap items-center justify-between gap-x-3 text-sm">
      <span role="status">{confirming ? "Guardando reto…" : count === 1 ? "Una sola opción" : count + " opciones"}</span>
      <Button size="sm" variant="ghost" onClick={() => draw(allChallenges)}>Quitar filtros</Button>
    </div>
    <div aria-live="polite" className="border-y py-4">
      {item ? <>
        <p className="text-sm font-bold text-primary-text">{levelNames[item.level]} · {topics[item.family]} · {item.approach?.mode}
          {item.baseId && " · Variante"}{review && " · Repaso"}</p>
        <h2 className="my-2 text-2xl">{item.title}</h2>
        <p>{item.objective}</p>
      </> : <p>No hay retos con esta combinación. Cambia un filtro para volver a sortear.</p>}
      {notice && <p className="mt-2">{notice}</p>}
    </div>
    {error && <p role="alert">{error}</p>}
    {item && <div className="flex flex-wrap gap-2">
      <Button onClick={() => accept(item, filters)}>{selected ? "Confirmar cambio" : "Empezar reto"}</Button>
      {count > 1 && <Button variant="outline" onClick={() => draw(filters)}><Shuffle />Sortear otro</Button>}
      <Button variant="secondary" onClick={() => draw(filters, "easier")}>Más fácil</Button>
      <Button variant="secondary" onClick={() => draw(filters, "harder")}>Más difícil</Button>
    </div>}
    {current && <Button variant="outline" onClick={() => accept(current, active?.filters ?? allChallenges)}>Repetir reto desde cero</Button>}
    <p className="text-sm text-muted-foreground">Al confirmar se guardan los filtros y se abre una práctica nueva. Las anteriores siguen en tu historial.</p>
  </fieldset>;
}

export function BrowserTraining({ bank }: { bank: BankCard[] }) {
  const [workshop, setWorkshop] = useState<Workshop | null>();
  const [retry, setRetry] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const [dialog, setDialog] = useState(false);
  useEffect(() => {
    let active = true;
    async function load() {
      const history = sessions((await withStorage(db => db.routeSummary())).entries);
      const hash = location.hash.slice(1);
      const selected = history.find(item => hash ? item.ref.session === hash : item.status === "active");
      const card = selected && destination(selected.ref, bank) && bank.find(item => item.id === selected.ref.activity);
      const trial = card && await readTrial(card);
      if (active) setWorkshop({ history, selected, trial, retired: !!(selected || hash) && !trial });
    }
    void load().catch(() => { if (active) setWorkshop(null); });
    return () => { active = false; };
  }, [bank, retry]);
  function open(next: Workshop) {
    setDialog(false);
    setWorkshop(next);
  }
  const picker = workshop && <Picker {...{ bank, workshop, open, confirming, setConfirming }} />;
  if (workshop?.trial && workshop.selected?.ref.session) {
    const change = <Dialog open={dialog} onOpenChange={value => { if (!confirming) setDialog(value); }}>
      <DialogTrigger asChild><Button variant="outline" size="sm">Otro reto</Button></DialogTrigger>
      <DialogContent className="max-w-3xl">
        <DialogTitle className="section-title pr-10">Otro reto</DialogTitle>
        <DialogDescription className="my-4">Cambiar de reto conserva tu borrador. Si hay una comprobación en curso, su resultado quedará en la práctica anterior.</DialogDescription>
        {picker}
      </DialogContent>
    </Dialog>;
    return <BrowserWorkspace slug={workshop.trial.slug} trial={workshop.trial} training={{ session: workshop.selected.ref.session, change }} />;
  }
  return <ShellFrame user={null} local>
    <div className="mx-auto max-w-3xl px-5 py-6">
      <div className="mb-4 h-28 overflow-hidden rounded-2xl"><Landscape night /></div>
      <h1 className="page-title">Modo infinito</h1>
      {workshop === undefined && <p role="status">Recuperando la práctica…</p>}
      {workshop === null && <div className="space-y-3">
        <p role="alert">No se pudo recuperar el reto. Comprueba tu conexión y el almacenamiento del navegador.</p>
        <Button variant="outline" onClick={() => { setWorkshop(undefined); setRetry(value => value + 1); }}>Reintentar carga del reto</Button>
      </div>}
      {workshop?.retired && <p className="my-4">Esta versión ya no está disponible. Consulta tu trabajo en el <Link className="text-link" href="/progreso#historial">historial</Link>.</p>}
      <p className="my-4">Practica con ejemplos públicos. Los resultados de prueba quedan fuera de los aciertos y fallos de Rutas.</p>
      {picker}
    </div>
  </ShellFrame>;
}
