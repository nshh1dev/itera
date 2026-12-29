"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { memo, useState, useSyncExternalStore } from "react";
import { ArrowLeft, ArrowRight, ChevronLeft, Play, Check, PanelLeftOpen, PanelLeftClose, Maximize2, Minimize2, History, Clock3, ChevronRight } from "lucide-react";
import { activityNames, languageNames, levelNames, type ActivityType, type Language, type Level, type RuntimeMode } from "@/lib/types";
import { cn } from "@/lib/utils";
import { exerciseHref } from "@/lib/path-navigation";
import { exerciseConditions } from "@/lib/learning-help";
import { sameProjectFiles } from "@/lib/project-draft-recovery";
import type { PracticeCase } from "@/lib/practice-case";
import { ShellFrame, type ShellUser } from "@/components/shell-frame";
import { ActivityList, type Activity } from "@/components/progress/activity-list";
import { Disclosure } from "@/components/arc/disclosure";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Results } from "./results";
import { Statement } from "./statement";
import { PersonalCase, StudyTools } from "./study-tools";
import { Notebook } from "./notebook";
import { LearningGuide, type PreviousExercise } from "./learning-guide";
import { Examples, type PublicExample } from "./examples";
import { EditorOptions } from "./editor-options";
import { ExerciseNotes } from "./exercise-notes";
import { ModuleLesson, type Lesson } from "./module-lesson";
import type { usePracticeDraft, PracticeDraft } from "./use-practice-draft";
import { PracticeHelp, Solution } from "./practice-help";
import { Reasoning } from "./study-help";
import type { StudyGuide } from "../../../content/python/learning-guides";
import { PanelSeparator, useWorkspaceLayout, useWorkspaceNavigation, WorkspaceTabs } from "./workspace-layout";
import { Celebration, type usePracticeExecution, type Continuation, type PracticeProgress } from "./practice-completion";

const CodeEditor = dynamic(() => import("./code-editor"), { ssr: false, loading: () => <div className="flex h-full items-center justify-center text-sm text-muted-foreground">Preparando tu editor…</div> });
const subscribe = () => () => {};
export type WorkspaceProps = PracticeDraft & {
  exerciseId: string; favorite: boolean;
  preview?: "single" | "project" | "prediction" | "counterexample"; predictionProgram?: string;
  continuation?: Continuation; progress: PracticeProgress; challenge?: string;
  guide?: StudyGuide; hasAlternative: boolean; helpUsed: boolean;
  solved: boolean; user: ShellUser | null; slug: string; title: string; category: string; level: Level;
  minutes: number; statement: string; objective: string; prerequisites: string[]; practiceGoals: string[];
  previousExercises: PreviousExercise[]; activityType: ActivityType; constraints: string[]; hints: string[];
  complexity: string; commonErrors: string[]; recentSubmissions: Activity[]; language: Language; lesson?: Lesson;
  runtimeMode: RuntimeMode; examples: PublicExample[]; nextHref?: string; previousHref?: string;
  position: number; total: number; pathSlug?: string;
};

type Frame = { exercise: WorkspaceProps; shell: typeof ShellFrame; favorite?: React.ReactNode };
export function WorkspaceFrame({ exercise: props, shell: AppShell, favorite, children }: Frame & { children: React.ReactNode }) {
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  if (!hydrated) return <AppShell user={props.user} workspace header={<p className="text-sm font-medium">{props.title}</p>}>
    <main id="main-content" className="workspace-main">
      <div className="workspace-mobile-tabs" aria-hidden="true"><span className="flex min-h-11 flex-1 items-center justify-center text-sm">Enunciado</span><span className="flex min-h-11 flex-1 items-center justify-center text-sm">Código</span><span className="flex min-h-11 flex-1 items-center justify-center text-sm">Resultados</span></div>
      <div className="workspace-grid">
        <section className="workspace-statement px-5 py-6 sm:px-7" aria-label="Enunciado"><Challenge exercise={props} favorite={favorite} /></section>
        <div className="hidden min-[1200px]:block" />
        <div className="workspace-editor-column"><p role="status" className="p-5 text-sm text-muted-foreground">Preparando tu editor…</p></div>
      </div>
    </main>
  </AppShell>;
  return children;
}

type Controls = Frame & {
  draft: Pick<ReturnType<typeof usePracticeDraft>, "code" | "pending" | "saveState" | "saveNotice" | "updateCode" | "resetTemplate" | "snapshot">
    & Partial<Pick<ReturnType<typeof usePracticeDraft>, "activeFile" | "projectFiles" | "selectProjectFile" | "offerPreviousProject" | "preserveGuestCode">>;
  execution: ReturnType<typeof usePracticeExecution>;
  recovery?: React.ReactNode;
  contextError?: string;
  saveHint?: React.ComponentProps<typeof PracticeHelp>["saveHint"];
  loadConcepts?: React.ComponentProps<typeof LearningGuide>["loadConcepts"];
  loadReasoning: () => Promise<string | null>;
  solution: (alternative?: boolean) => ReturnType<React.ComponentProps<typeof Solution>["request"]>;
  local?: { ready: boolean; status: React.ReactNode; notice?: string; stop: () => void; notes: React.ReactNode; change?: React.ReactNode };
};

export function WorkspaceReady({ exercise: props, shell: AppShell, favorite, draft, execution, contextError,
  local, recovery, saveHint, loadConcepts, loadReasoning, solution }: Controls) {
  const guest = !local && !props.userId;
  const router = useRouter();
  const currentHref = exerciseHref(props.slug, props.language, props.pathSlug);
  const backHref = local?.change ? "/inicio" : local
    ? `/rutas${props.preview && props.pathSlug ? "/" + props.pathSlug : ""}#paso-${props.slug}` : props.pathSlug
    ? `/rutas/${encodeURIComponent(props.pathSlug)}?lenguaje=${props.language}#paso-${encodeURIComponent(props.slug)}`
    : `/rutas?lenguaje=${props.language}&desde=${encodeURIComponent(props.slug)}`;
  const next = props.continuation ?? { href: backHref, label: props.pathSlug ? "Ver mi ruta" : "Ver rutas" };
  const prediction = props.preview === "prediction";
  const examplesOnly = props.preview === "project" || props.preview === "single";
  const singleAction = prediction || (props.level === "INITIATION" && !examplesOnly && !props.preview);
  const { code, activeFile, projectFiles = [], pending, saveState, preserveGuestCode } = draft;
  const readOnly = pending || !!projectFiles.find(file => file.path === activeFile)?.readOnly;
  const [consulted, setConsulted] = useState(props.helpUsed);
  const onConsult = () => setConsulted(true);
  const saveNotice = [draft.saveNotice, contextError].filter(Boolean).join(" ");
  const { mobileTab, navigate, codePanel, resultsPanel, connectEditor, returnToCode, handleReturn } = useWorkspaceNavigation();
  const { simple, setSimple, autocomplete, setAutocomplete, fontSize, setFontSize,
    statementSize, resultSize, wideCode, setWideCode, resultsCollapsed, setResultsCollapsed, toggleResults } = useWorkspaceLayout();
  const focused = wideCode && resultsCollapsed;
  const focusLabel = focused ? "Salir de concentración" : "Concentración";
  const statementLabel = wideCode ? "Ver enunciado" : "Ocultar enunciado";

  const { result, busy, request } = execution;
  const passed = !props.preview && (execution.passed || (!!local && props.solved));
  const executionNotice = [local?.notice, busy ? execution.error : "", execution.storageError].filter(Boolean).join(" ");
  const codeChanged = !!request && (request.files ? !sameProjectFiles(request.files, projectFiles) : (request.prediction ?? request.code) !== code);

  function execute(mode: "examples" | "submit" | "tests" | "custom", custom?: PracticeCase) {
    if (busy || pending || (local && !local.ready) || (mode === "tests" && !props.project?.testEntrypoint)) return;
    if (guest) { preserveGuestCode?.(); router.push(`/iniciar-sesion?volver=${encodeURIComponent(currentHref)}`); return; }
    if (examplesOnly && mode === "submit") mode = "examples";
    navigate("results");
    setResultsCollapsed(false);
    resultsPanel.current?.scrollTo({ top: 0 });
    const sent = draft.snapshot();
    execution.start(sent.code, mode, sent.files, custom);
  }

  return <AppShell user={props.user} workspace header={
    <div className="flex min-w-0 items-center gap-2 sm:gap-3">
      <Link href={backHref} className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground hover:text-foreground" aria-label={local?.change ? "Volver a Inicio" : props.pathSlug ? "Volver a la ruta" : "Volver a Rutas"}><ArrowLeft className="size-4" /><span className="hidden sm:inline">{local?.change ? "Inicio" : props.pathSlug ? "Mi ruta" : "Rutas"}</span></Link>
      <ChevronRight className="hidden size-3 shrink-0 text-muted-foreground sm:block" /><span className="min-w-0 flex-1 truncate text-sm font-medium" title={props.title}>{props.title}</span>
      <div className="ml-auto flex shrink-0 items-center gap-1">
        {props.pathSlug && props.position > 0 && <span className="px-1 text-xs tabular-nums text-muted-foreground"><span className="sr-only">Ejercicio </span>{props.position} de {props.total}</span>}
        {local?.change ?? <nav aria-label="Navegación entre ejercicios" className="flex items-center">
          {props.previousHref ? <Button asChild variant="ghost" size="icon" className="size-8"><Link prefetch={local ? false : undefined} href={props.previousHref} aria-label="Ejercicio anterior" title="Ejercicio anterior"><ChevronLeft /></Link></Button> : <Button variant="ghost" size="icon" className="size-8" disabled aria-label="No hay ejercicio anterior" title="No hay ejercicio anterior"><ChevronLeft /></Button>}
          {props.nextHref ? <Button asChild variant="ghost" size="icon" className="size-8"><Link prefetch={local ? false : undefined} href={props.nextHref} aria-label="Ejercicio siguiente" title="Ejercicio siguiente"><ChevronRight /></Link></Button> : <Button variant="ghost" size="icon" className="size-8" disabled aria-label="No hay ejercicio siguiente" title="No hay ejercicio siguiente"><ChevronRight /></Button>}
        </nav>}
        {guest && <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex"><Link onClick={preserveGuestCode} href={`/registro?volver=${encodeURIComponent(currentHref)}`}>Crear cuenta para practicar</Link></Button>}
      </div>
    </div>
  }>
    <main id="main-content" className="workspace-main">
      <p className="sr-only" role="status">Borrador: {saveNotice || saveState}</p>
      {pending && <p role="status" className="bg-surface px-4 py-2 text-sm min-[1200px]:hidden">Hay copias pendientes de comparar. Abre la sección Código para elegir cuál continuar.</p>}
      <WorkspaceTabs active={mobileTab} navigate={navigate} />
      <div className="workspace-grid" data-wide-code={wideCode} style={{ "--statement-width": `${statementSize.value}%` } as React.CSSProperties}>
        <section id="workspace-statement" className={cn("workspace-statement px-5 py-6 sm:px-7 min-[1200px]:block", mobileTab !== "statement" && "hidden")} aria-label="Enunciado">
          <Challenge exercise={props} favorite={favorite} />
          {guest && <p className="mt-4 text-sm leading-6 text-muted-foreground">Puedes explorar y escribir un borrador aquí. Para ejecutar código y guardar tu progreso necesitas una cuenta. Tu borrador se conserva en este navegador.</p>}
          <Button variant="outline" className="mt-6 w-full min-[1200px]:hidden" onClick={returnToCode}>Ir al código<ArrowRight /></Button>
          {props.solved && !local && <p className="my-4 text-sm leading-6">
            {props.review && <>Repaso temporal. Al salir se descartan los cambios y se conservan los envíos.
              {props.continuation && <Link className="text-link my-2 flex w-fit" href={props.continuation.href}>{props.continuation.label}</Link>}
            </>}
            <Link className="text-link" href={currentHref + (props.review ? "" : "&repaso=1")}>
              {props.review ? "Volver a mi borrador" : "Reintentar desde cero"}
            </Link>
          </p>}
          <Tabs defaultValue="help" className="workspace-reference">
            <TabsList aria-label="Recursos del ejercicio" className="flex w-full flex-wrap">
              <TabsTrigger value="help" className="flex-1 font-bold">Ayudas</TabsTrigger>
              <TabsTrigger value="tools" className="flex-1 font-bold">Herramientas</TabsTrigger>
              {(local || props.userId) && <TabsTrigger value="notes" className="flex-1 font-bold">Apuntes</TabsTrigger>}
            </TabsList>
            <TabsContent value="help" forceMount className="data-[state=inactive]:hidden">
              <LearningGuide loadConcepts={loadConcepts} title={props.title} statement={props.statement} objective={props.objective} prerequisites={props.prerequisites} practiceGoals={props.practiceGoals} previousExercises={props.previousExercises} collapsibleTheory={props.language === "python"}>
                {props.lesson && <ModuleLesson lesson={props.lesson} language={props.language} />}
                {props.complexity.trim() && <ExerciseNotes complexity={props.complexity} commonErrors={[]} />}
              </LearningGuide>
              <PracticeHelp saveHint={saveHint} hints={props.hints} commonErrors={props.commonErrors} onConsult={onConsult} handleReturn={handleReturn} returnToCode={returnToCode} />
              {props.guide && <Reasoning guide={props.guide} load={loadReasoning}>
                {props.hasAlternative && <Solution alternative request={() => solution(true)} onConsult={onConsult} />}
              </Reasoning>}
              {!props.preview && <Solution request={() => solution()} onConsult={onConsult} />}
            </TabsContent>
            <TabsContent value="tools" forceMount className="data-[state=inactive]:hidden">
              {((props.userId && !props.project) || props.preview === "project") && <PersonalCase example={props.examples[0]} mode={props.runtimeMode}
                disabled={busy || pending || (local && !local.ready) || !code.trim()} run={data => execute("custom", data)} />}
              <StudyTools advanced={props.level === "ADVANCED"} />
            </TabsContent>
            {local && <TabsContent value="notes" className="pt-4">{local.notes}</TabsContent>}
            {props.userId && <TabsContent value="notes" forceMount className="pt-4 data-[state=inactive]:hidden">
              <Notebook userId={props.userId} slug={props.slug} language={props.language} />
              <Link href="/progreso?apuntes=1#apuntes" className="text-link">Ver todos mis apuntes<ArrowRight size={16} /></Link>
            </TabsContent>}
            {props.challenge && <Disclosure triggerClassName="help-row" title="Reto de cierre del módulo" defaultOpen={props.solved}>
              <p className="pb-3 leading-7">{props.challenge}</p>
              <p className="pb-3 text-sm text-muted-foreground">Practica sin pistas. Esta variante opcional queda fuera de la evaluación.</p>
            </Disclosure>}
          </Tabs>
          {guest && <Link onClick={preserveGuestCode} href={`/registro?volver=${encodeURIComponent(currentHref)}`} className="text-link mt-5 text-xs sm:hidden">Crear cuenta para practicar<ArrowRight className="size-3.5" /></Link>}
        </section>
        <PanelSeparator panel="statement" size={statementSize} />
        <div className="workspace-editor-column min-w-0" style={{ "--results-height": `${resultSize.value}px` } as React.CSSProperties}>
          <div ref={codePanel} id="workspace-code" tabIndex={-1} aria-label="Tu código" className={cn("workspace-code", mobileTab !== "code" && "hidden")}>
            <div className="workspace-toolbar flex min-h-12 shrink-0 flex-wrap items-center gap-x-2 px-3 py-1">
              <Button variant="ghost" size="icon" className="hidden min-[1200px]:inline-flex" aria-label={statementLabel} title={statementLabel}
                aria-controls="workspace-statement" aria-expanded={!wideCode} onClick={() => setWideCode(value => !value)}>
                {wideCode ? <PanelLeftOpen /> : <PanelLeftClose />}
              </Button>
              <span className="sr-only sm:not-sr-only sm:text-sm">{prediction ? "Tu predicción" : props.project ? "Archivos del proyecto" : "Tu solución"}</span>
              {!prediction && <span className="text-xs font-medium"><span className="sr-only">Lenguaje del ejercicio: </span>{languageNames[props.language]}</span>}
              {props.project && <>
                <label className="sr-only" htmlFor="project-file">Archivo del proyecto</label>
                <select id="project-file" value={activeFile} onChange={event => draft.selectProjectFile?.(event.target.value)} className="min-h-11 max-w-40 truncate rounded-md bg-surface-secondary px-2 text-xs font-medium md:min-h-8">
                  {projectFiles.map(file => <option key={file.path} value={file.path}>{file.path}{file.readOnly ? " · lectura" : ""}</option>)}
                </select>
              </>}
              <span className="ml-auto flex items-center gap-1.5 text-xs text-muted-foreground">{saveState === "Guardado" && <Check className="size-3" />}{saveState}</span>
              {!prediction && <div className="flex items-center gap-1 max-sm:ml-auto">
                <Button variant="ghost" size="sm" className="px-2" aria-pressed={simple} onClick={() => setSimple(!simple)}>{simple ? "Usar editor avanzado" : "Editor sencillo"}</Button>
                {props.recentSubmissions.length > 0 && <Dialog>
                  <DialogTrigger asChild><Button variant="ghost" size="icon" aria-label="Historial" title="Historial"><History /></Button></DialogTrigger>
                  <DialogContent>
                    <DialogTitle className="pr-7 text-lg font-semibold">Historial de este ejercicio</DialogTitle>
                    <DialogDescription className="mt-2 text-sm text-muted-foreground">Últimas ejecuciones en {languageNames[props.language]}. No es el resultado del código que estás editando.</DialogDescription>
                    <ActivityList entries={props.recentSubmissions} compact />
                  </DialogContent>
                </Dialog>}
                <Button variant="ghost" size="icon" className="hidden min-[1200px]:inline-flex" aria-label={focusLabel} title={focusLabel} aria-pressed={focused}
                  onClick={() => { setWideCode(!focused); setResultsCollapsed(!focused); }}>
                  {focused ? <Minimize2 /> : <Maximize2 />}
                </Button>
                <EditorOptions fontSize={fontSize} onFontSize={setFontSize} code={code} onReset={draft.resetTemplate}
                  simple={simple} singleAction={singleAction} autocomplete={!simple && props.language === "python" ? autocomplete : undefined} onAutocomplete={setAutocomplete}
                  onPrevious={props.project && !props.review && props.previousFiles ? draft.offerPreviousProject : undefined}
                  project={!!props.project} pending={pending} busy={busy} />
              </div>}
            </div>
            {saveNotice && <p role="alert" className="border-b bg-surface px-4 py-3 text-xs leading-6">{saveNotice}</p>}
            {recovery}
            <div className="editor-region">
              {prediction || simple ? <textarea ref={connectEditor} maxLength={prediction ? 80 : undefined}
                placeholder={prediction ? "Escribe un número por línea" : undefined}
                aria-label={prediction ? "Tu predicción" : `Editor sencillo de ${props.project ? activeFile : languageNames[props.language]}`}
                readOnly={readOnly} className="h-full w-full resize-none bg-editor-background px-5 py-5 font-mono leading-7 focus-visible:-outline-offset-2"
                style={{ fontSize }} value={code} onChange={event => draft.updateCode(event.target.value)}
                onKeyDown={event => {
                  if (event.key !== "Enter" || !(event.ctrlKey || event.metaKey) || event.nativeEvent.isComposing) return;
                  event.preventDefault();
                  if (!event.repeat && code.trim()) execute(singleAction || event.shiftKey ? "submit" : "examples");
                }} spellCheck={false} autoCapitalize="off" autoCorrect="off" />
                : <CodeEditor focusRef={connectEditor} code={code} autocomplete={autocomplete} readOnly={readOnly} language={props.language}
                  modelPath={props.project ? `${props.variantId}/${activeFile}` : undefined} onChange={draft.updateCode} fontSize={fontSize}
                  onRun={() => execute(singleAction ? "submit" : "examples")} onSubmit={() => execute("submit")} />}
            </div>
          </div>
          <div className={cn("workspace-actions flex shrink-0 flex-wrap items-center justify-end gap-2 px-4 py-3 min-[1200px]:flex", mobileTab === "statement" && "hidden")}>
            <p id="execution-help" className={passed ? "sr-only" : "mr-auto text-xs leading-6 text-muted-foreground"}>
              {props.preview ? "Prueba local sin progreso." : singleAction ? "Comprobar guarda tu avance si aciertas." : "Solo «Comprobar solución» guarda tu avance."}
              {props.project?.testEntrypoint && " Tus pruebas no verifican la cobertura."}
              {guest && " Para ejecutar, inicia sesión. Tu código queda en este navegador."}
            </p>
            {passed && <Button asChild className="workspace-next mr-auto min-w-0 font-bold">
              <Link prefetch={local ? false : undefined} href={next.href} title={next.label}><span className="line-clamp-2 wrap-anywhere">{next.label}</span><ArrowRight aria-hidden="true" /></Link>
            </Button>}
            {local?.status}
            {local && busy && <Button variant="outline" onClick={() => { local.stop(); navigate("results"); }}>Detener</Button>}
            {props.project?.testEntrypoint && <Button aria-describedby="execution-help" className="min-w-0 flex-1 whitespace-normal px-2 text-xs sm:flex-none sm:px-3" variant="secondary" disabled={busy || pending || (local && !local.ready)} onClick={() => execute("tests")}><Play data-icon="inline-start" />Ejecutar mis pruebas</Button>}
            {!singleAction && <Button aria-describedby="execution-help" className="min-w-0 flex-1 whitespace-normal px-2 text-xs [&_svg]:hidden min-[380px]:[&_svg]:block sm:flex-none sm:px-3" variant="outline" disabled={busy || pending || (local && !local.ready) || (!props.project && !code.trim())} onClick={() => execute("examples")}><Play data-icon="inline-start" />{props.preview === "counterexample" ? "Probar propuesta" : "Ejecutar ejemplos"}</Button>}
            {!examplesOnly && <Button aria-describedby="execution-help" className="min-w-0 flex-1 whitespace-normal px-2 text-xs [&_svg]:hidden min-[380px]:[&_svg]:block sm:flex-none sm:px-3" variant={passed ? "outline" : "default"} loading={busy} disabled={(local && !local.ready) || pending || (!props.project && !code.trim())} onClick={() => execute("submit")}><Check data-icon="inline-start" />{prediction ? "Comprobar predicción" : "Comprobar solución"}</Button>}
          </div>
          {!resultsCollapsed && <PanelSeparator panel="results" size={resultSize} />}
          <div ref={resultsPanel} id="workspace-results" tabIndex={-1} onKeyDown={handleReturn} data-collapsed={resultsCollapsed} className={cn("workspace-results min-[1200px]:block", mobileTab !== "results" && "hidden")}>
            <Results preview={props.preview} result={result} request={request} codeChanged={codeChanged} busy={busy} error={busy ? "" : execution.error} notice={executionNotice}
              reviewHref={local || props.review ? undefined : `${currentHref}&repaso=1`}
              collapsed={resultsCollapsed} onToggle={toggleResults} onReturnToCode={returnToCode} runtimeMode={props.runtimeMode} />
          </div>
        </div>
      </div>
      <Celebration open={execution.celebrating} dismiss={execution.dismiss} returnToCode={returnToCode}
        next={next} progress={props.progress} total={props.total} inPath={!!props.pathSlug} skill={props.objective.trim() || props.category}>
        {consulted && !local && <p className="mt-3 text-sm leading-6">Como usaste una ayuda, Progreso puede sugerirte un repaso al cabo de un día. Si quieres, vuelve otro día y prueba sin ayuda.</p>}
        {props.guide && <div className="workspace-reference"><Reasoning guide={props.guide} load={loadReasoning} /></div>}
      </Celebration>
    </main>
  </AppShell>;
}

const Challenge = memo(function Challenge({ exercise: props, favorite }: Pick<Frame, "exercise" | "favorite">) {
  const conditions = exerciseConditions(props.constraints, props.statement, props.language);
  return <div className="challenge-sheet wrap-anywhere">
    <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted-foreground">
      <Badge>{levelNames[props.level]}</Badge>
      <span className="font-semibold">{props.activityType === "PRACTICE" || props.activityType === "INTEGRATION" ? "Desafío independiente" : activityNames[props.activityType]}</span>
      <span className="ml-auto flex items-center gap-1.5"><Clock3 className="size-3.5" />{props.minutes} min orientativos</span>
    </div>
    <div className="flex items-start justify-between gap-2">
      <h1>{props.title}</h1>
      {favorite}
    </div>
    <h2 className="mt-5 text-base font-bold">Tu reto</h2>
    <Statement text={props.statement} editorialHeadings={props.language === "python"} inlineCode={props.language === "python"} />
    {conditions.length > 0 && <section className="mt-5" aria-label="Condiciones del ejercicio"><h3 className="text-sm font-semibold">Condiciones</h3><ul className="mt-2 list-disc space-y-1 pl-4 text-base leading-7 text-muted-foreground">{conditions.map(constraint => <li key={constraint}>{constraint}</li>)}</ul></section>}
    {props.preview && <p className="mt-4 rounded-md bg-surface-secondary p-3 text-sm leading-6">
      {props.preview === "single" ? "Puedes editar y guardar el código. Los ejemplos solo se ejecutan con la plantilla original."
        : props.project ? "Vista previa de la plantilla. Solo puedes ejecutar ejemplos y pruebas con cambios acotados. Puedes guardar cualquier otra edición."
        : props.predictionProgram ? "Se ejecuta el programa de abajo. Tu respuesta se guarda como texto."
          : "Escribe una sola llamada a print con el texto elegido entre comillas."} Esta práctica no suma progreso.
    </p>}
    {props.predictionProgram && <pre className="code-block mt-3">{props.predictionProgram}</pre>}
    <Examples examples={props.examples} runtimeMode={props.runtimeMode} readableJson={props.language === "python"} />
  </div>;
});
