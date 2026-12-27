"use client";

import dynamic from "next/dynamic";
import { BookOpen, CircleAlert, Star } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, useTransition } from "react";
import { levelNames, type ExecutionResult, type Level, type RuntimeMode } from "@/lib/types";
import { isTrainingPrediction } from "@/lib/practice-case";
import type { Adjustment, TrainingApproach } from "@/lib/training";
import { nextTraining, saveTraining, setTrainingFavorite, trainingConcepts, trainingReasoning, trainingSolution } from "@/server/training/actions";
import type { StudyGuide } from "../../content/python/learning-guides";
import { Disclosure } from "./arc/disclosure";
import { Concepts, Reasoning } from "./practice/study-help";
import { Solution } from "./practice/practice-help";
import { Button } from "./ui/button";
import { Statement } from "./practice/statement";
import { Examples, type PublicExample } from "./practice/examples";
import { Results } from "./practice/results";
import { DraftRecovery } from "./practice/draft-recovery";
import { useDraftRecovery } from "./practice/use-draft-recovery";
import { useExecution } from "./practice/use-execution";

const CodeEditor = dynamic(() => import("./practice/code-editor"), { ssr: false });
const subscribe = () => () => {};
type Item = {
  id: string; userId: string; code: string; revision: number; review: boolean; favorite: boolean; backHref: string;
  title: string; level: Level; task: string; theory: string; runtimeMode: RuntimeMode;
  approach?: TrainingApproach; predictionProgram?: string; guide: StudyGuide; solutionUsed: boolean;
  hints: string[]; commonError: string; examples: PublicExample[]; result: ExecutionResult | null;
};

export function TrainingWorkspace({ item }: { item: Item }) {
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  return ready ? <Workshop item={item} /> : <p className="p-5">Preparando tu reto…</p>;
}

function Workshop({ item }: { item: Item }) {
  const router = useRouter();
  const key = `itera:training:${item.userId}:${item.id}`;
  const execution = useExecution({ key: key + ":execution", variantId: "training-" + item.id, initialResult: item.result });
  const recovery = useDraftRecovery(key, { code: item.code, revision: item.revision });
  const [code, setCode] = useState(recovery.initialCode);
  const latest = useRef(code);
  const remote = useRef({ code: item.code, revision: item.revision });
  const [revision, setRevision] = useState(item.revision);
  const saving = useRef<Promise<boolean> | null>(null);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(code === item.code);
  const [moving, transition] = useTransition();
  const [consulted, setConsulted] = useState(item.solutionUsed);
  const passed = !execution.busy && !execution.error && execution.result?.mode === "submit" && execution.result.status === "PASSED";
  function onConsult() { if (!passed) setConsulted(true); }
  const [hints, setHints] = useState(0);
  const [layout] = useState(() => {
    try { return JSON.parse(localStorage.getItem("itera:workspace") ?? "null"); }
    catch { return null; }
  });
  const [simple, setSimple] = useState(layout?.simple === true);
  const fontSize = Number.isFinite(layout?.fontSize) ? Math.max(12, Math.min(22, layout.fontSize)) : 16;
  const [panel, setPanel] = useState<"task" | "code">("task");
  const blocked = moving || execution.busy || recovery.pending;
  const counterexample = item.approach?.mode === "Buscar un contraejemplo";
  const { predictionProgram } = item;

  function edit(value: string) {
    if (value.length > 30000) { setError("El código admite hasta 30 000 caracteres."); return; }
    latest.current = value;
    setCode(value);
    setSaved(value === remote.current.code);
    recovery.persist(value, remote.current.revision, remote.current.code);
  }

  async function save(): Promise<boolean> {
    if (recovery.pending) return false;
    if (saving.current) return await saving.current && save();
    const snapshot = latest.current;
    if (snapshot === remote.current.code) return true;
    saving.current = (async () => {
      try {
        const next = await saveTraining({ variantId: item.id, code: snapshot, revision: remote.current.revision });
        if (!next) { setError("El reto cambió en otra ventana. Recarga para comparar las copias."); return false; }
        remote.current = { code: snapshot, revision: next };
        setRevision(next);
        recovery.persist(latest.current, next, snapshot);
        setSaved(latest.current === snapshot);
        return true;
      } catch {
        setError("No se pudo guardar en la cuenta. Conserva tu código y vuelve a intentarlo.");
        return false;
      }
    })();
    try { return await saving.current; } finally { saving.current = null; }
  }

  useEffect(() => {
    const timer = setTimeout(() => { void save(); }, 800);
    return () => clearTimeout(timer);
    // La escritura se programa al editar o resolver un conflicto.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, recovery.pending]);

  function move(action: Adjustment | "end" | "history" | "submit" | "examples") {
    if (blocked) return;
    setError("");
    transition(async () => {
      if (!await save()) return;
      if (action === "history") { router.push("/progreso/entrenamiento"); return; }
      if (action === "end") { router.push(item.backHref); return; }
      if (action === "examples" || action === "submit") {
        if (predictionProgram) {
          if (!isTrainingPrediction(code)) { setError("Escribe tu predicción con un número por línea."); return; }
          execution.start({ prediction: code }, "submit");
        } else {
          if (!code.trim()) { setError("Escribe código antes de ejecutar."); return; }
          execution.start(code, action);
        }
        return;
      }
      try {
        const response = await nextTraining(item.id, action);
        if (response.error) setError(response.error);
        else router.refresh();
      } catch { setError("No se pudo cambiar de reto. Recarga para comprobar el reto actual."); }
    });
  }

  return <main id="main-content" className="min-h-dvh">
    <header className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-2">
      <Button size="sm" variant="ghost" disabled={blocked} onClick={() => move("end")}>Terminar</Button>
      <span className="mr-auto text-sm font-bold">Entrenamiento · {levelNames[item.level]}{item.review && " · Repaso"}</span>
      <div className="flex items-center gap-1">
        <form action={setTrainingFavorite.bind(null, item.id, !item.favorite)}>
          <Button type="submit" variant="ghost" size="icon" aria-pressed={item.favorite} disabled={blocked}
            aria-label={item.favorite ? "Quitar de favoritos" : "Guardar en favoritos"}>
            <Star aria-hidden="true" className={item.favorite ? "fill-current text-primary-text" : ""} />
          </Button>
        </form>
        <Button size="sm" variant="ghost" disabled={blocked} onClick={() => move("history")}>Historial</Button>
      </div>
      <div className="flex flex-wrap gap-1">
        <Button size="sm" variant="ghost" disabled={blocked} onClick={() => move("easier")}>Más fácil</Button>
        <Button size="sm" variant="ghost" disabled={blocked} onClick={() => move("harder")}>Más difícil</Button>
        <Button size="sm" variant="outline" disabled={blocked} onClick={() => move("auto")}>Otro reto</Button>
      </div>
    </header>
    {error && <p className="px-5 py-2 text-sm text-primary-text" role="alert">{error}</p>}
    <div className="flex gap-1 p-2 min-[1200px]:hidden">
      <Button variant="segment" aria-pressed={panel === "task"} onClick={() => setPanel("task")}>Enunciado</Button>
      <Button variant="segment" aria-pressed={panel === "code"} onClick={() => setPanel("code")}>Código y resultados</Button>
    </div>
    <div className="grid min-[1200px]:grid-cols-[36%_1fr]">
      <section className={`min-w-0 border-r border-border px-5 py-5 lg:px-7 ${panel === "task" ? "" : "max-[1199px]:hidden"}`}>
        <h1 className="section-title">{item.title}</h1>
        <Statement text={item.task} inlineCode />
        {item.approach && <p className="mt-3 text-sm leading-6">
          <strong>{item.approach.mode}.</strong> {item.approach.prompt}
        </p>}
        {!counterexample && <Examples examples={item.examples} runtimeMode={item.runtimeMode} readableJson />}
        <div className="workspace-reference mt-5 border-t border-border leading-7 wrap-anywhere">
          <Concepts load={() => trainingConcepts(item.id)} />
          <Disclosure triggerClassName="help-row" title={<><BookOpen aria-hidden="true" />Antes de resolver</>}><p className="py-3">{item.theory}</p></Disclosure>
          {item.hints.slice(0, hints).map((hint, i) => <p className="py-2" key={hint}>Pista {i + 1} · {hint}</p>)}
          {hints < item.hints.length && <Button className="my-2" size="sm" variant="outline" onClick={() => setHints(hints + 1)}>Ver pista {hints + 1}</Button>}
          <Disclosure triggerClassName="help-row" title={<><CircleAlert aria-hidden="true" />Revisar errores comunes</>}><p className="py-3">{item.commonError}</p></Disclosure>
          <Reasoning guide={item.guide} load={() => trainingReasoning(item.id)}>
            <Solution alternative request={() => trainingSolution(item.id, "alternative")} onConsult={onConsult} />
          </Reasoning>
          <Solution request={() => trainingSolution(item.id)} onConsult={onConsult} />
        </div>
      </section>
      <section className={`min-w-0 ${panel === "code" ? "" : "max-[1199px]:hidden"}`} aria-label="Código y resultados">
        <div className="flex flex-wrap items-center gap-2 bg-surface px-4 py-1 text-sm">
          <strong>{predictionProgram ? "Python · Solo lectura" : "Python"}</strong>
          <span className="mr-auto text-xs text-muted-foreground" role="status">{saved ? "Reto guardado" : "Pendiente de guardar"}</span>
          {!predictionProgram && <Button variant="ghost" size="sm" aria-pressed={simple} onClick={() => setSimple(!simple)}>Editor sencillo</Button>}
        </div>
        <DraftRecovery pending={recovery.pending} copies={recovery.copies} current={{ code, revision, source: "local" }}
          onChoose={copy => { recovery.resolve(copy, { code, revision }, remote.current.code); edit(copy.code); }} />
        {recovery.error && <p role="alert">{recovery.error}</p>}
        {predictionProgram ? <Prediction program={predictionProgram} value={code} onChange={edit} fontSize={fontSize}
          blocked={blocked} onSubmit={() => move("submit")} execution={execution} /> : <>
        <div className="h-[48dvh] min-h-52 bg-editor-background">
          {simple ? <textarea aria-label="Código del reto" value={code} readOnly={moving || recovery.pending}
            className="h-full w-full resize-none bg-editor-background p-4 font-mono leading-7 focus-visible:-outline-offset-2"
            style={{ fontSize }} onChange={e => edit(e.target.value)} onKeyDown={e => {
              if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && !e.nativeEvent.isComposing) {
                e.preventDefault(); if (!e.repeat) move(e.shiftKey ? "submit" : "examples");
              }
            }} spellCheck={false} /> :
            <CodeEditor code={code} language="python" fontSize={fontSize} autocomplete={layout?.autocomplete !== false}
              readOnly={moving || recovery.pending} onChange={edit} onRun={() => move("examples")} onSubmit={() => move("submit")} />}
        </div>
        <div className="flex flex-wrap justify-end gap-2 bg-surface p-3">
          <Button variant="outline" disabled={blocked} onClick={() => move("examples")}>{counterexample ? "Probar propuesta" : "Ejecutar ejemplos"}</Button>
          <Button disabled={blocked} onClick={() => move("submit")}>Comprobar solución</Button>
        </div>
        <Results result={execution.result} request={execution.request} codeChanged={execution.request?.code !== code}
          busy={execution.busy} error={execution.error} notice={execution.storageError} runtimeMode={item.runtimeMode} />
        </>}
        {passed && consulted && <p className="p-4 text-sm leading-6">Si quieres, practica otro día la misma idea sin mirar la solución.</p>}
      </section>
    </div>
  </main>;
}

function Prediction({ program, value, onChange, fontSize, blocked, onSubmit, execution }: {
  program: string; value: string; onChange: (value: string) => void; fontSize: number;
  blocked: boolean; onSubmit: () => void; execution: ReturnType<typeof useExecution>;
}) {
  const { result, busy, error, storageError } = execution;
  const comparison = result?.results[0];
  return <>
    <pre className="overflow-auto bg-editor-background p-4 font-mono leading-7" style={{ fontSize }}>{program}</pre>
    <div className="space-y-3 p-4">
      <label className="block text-sm font-bold">Mi predicción
        <textarea className="field mt-2 block w-full font-mono" rows={2} maxLength={80} spellCheck={false}
          readOnly={blocked} value={value} onChange={event => onChange(event.target.value)} onKeyDown={event => {
            if ((event.ctrlKey || event.metaKey) && event.key === "Enter" && !event.nativeEvent.isComposing) {
              event.preventDefault(); if (!event.repeat) onSubmit();
            }
          }} />
      </label>
      <p className="text-sm text-muted-foreground">Escribe la salida, un número por línea. Al comprobar se guardará tu respuesta y se ejecutará el programa.</p>
      <Button disabled={blocked || !value.trim()} onClick={onSubmit}>Comprobar predicción</Button>
      {storageError && <p role="alert">{storageError}</p>}
      <section aria-label="Resultado de la predicción" aria-live="polite" className="space-y-3 text-sm">
        {error ? <p>{error}</p> : busy ? <p>Comprobando tu predicción…</p>
          : result?.status === "ERROR" ? <p>La ejecución se interrumpió. No cuenta como fallo. Vuelve a intentarlo.</p>
          : comparison?.visible && <>
            <h2 className="font-bold">{comparison.passed ? "Tu predicción coincide." : "La salida es distinta. Revisa el recorrido paso a paso."}</h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">Predicción enviada<pre className="mt-1 overflow-auto font-mono">{String(comparison.expected)}</pre></div>
              <div className="min-w-0">Salida real<pre className="mt-1 overflow-auto font-mono">{String(comparison.actual)}</pre></div>
            </div>
            {comparison.expected !== value && <p>Tu borrador cambió después de enviar esta predicción.</p>}
          </>}
      </section>
    </div>
  </>;
}
