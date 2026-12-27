"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowLeft, ArrowRight, ChevronLeft, Play, Check, Lightbulb, PanelLeftOpen, PanelLeftClose, Maximize2, Minimize2, History, Clock3, ChevronRight, FileCode2, CircleAlert, Plus, GripVertical, GripHorizontal } from "lucide-react";
import type { Language, Level, RuntimeMode } from "@/lib/types";
import { activityNames, type ActivityType } from "@/lib/types";
import { languageNames, levelNames } from "@/lib/types";
import { cn } from "@/lib/utils";
import { exerciseHref } from "@/lib/path-navigation";
import { exerciseConditions, uniqueHelp } from "@/lib/learning-help";
import { draftSaveFeedback, temporaryDraftFailure } from "@/lib/draft-sync";
import { saveDraft, recordHint, revealSolution, rememberPractice } from "@/server/practice/actions";
import { Button } from "@/components/ui/button";
import { MotionReveal } from "@/components/motion-reveal";
import { AppShell, type ShellUser } from "@/components/app-shell";
import { Results } from "./results";
import { Statement } from "./statement";
import { PersonalCase, StudyTools } from "./study-tools";
import { Notebook } from "./notebook";
import type { PracticeCase } from "@/lib/practice-case";
import { LearningGuide, type PreviousExercise } from "./learning-guide";
import { Examples, type PublicExample } from "./examples";
import { EditorOptions } from "./editor-options";
import { CopySolutionButton } from "./copy-solution-button";
import { ExerciseNotes } from "./exercise-notes";
import { ActivityList, type Activity } from "@/components/progress/activity-list";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ModuleLesson, type Lesson } from "./module-lesson";
import { usePanelSize } from "./use-panel-size";
import { Disclosure } from "@/components/arc/disclosure";
import { Selection } from "@/components/arc/selection";
import { LayoutGroup } from "motion/react";
import { useDraftRecovery } from "./use-draft-recovery";
import { DraftRecovery } from "./draft-recovery";
import type { DraftCopy } from "@/lib/draft-recovery";
import { useExecution } from "./use-execution";
import { cloneProjectFiles, projectLimits, type ProjectDefinition, type ProjectFile } from "@/lib/project";
import { parseStoredProjectDraft, projectEditorSelection, sameProjectFiles, type ProjectDraftCopy } from "@/lib/project-draft-recovery";
import { useProjectDraftRecovery } from "./use-project-draft-recovery";
import { ProjectDraftRecovery } from "./project-draft-recovery";

const CodeEditor = dynamic(() => import("./code-editor"), { ssr: false, loading: () => <div className="flex h-full items-center justify-center text-sm text-muted-foreground">Preparando tu editor…</div> });
const subscribe = () => () => {};
const settingsKey = "itera:workspace";
// Preferencias de la interfaz compartidas por todos los ejercicios. Se leen y
// escriben solo en el cliente, cuando el espacio ya está hidratado.
function readLayout() {
  const fallback = { simple: false, autocomplete: true, fontSize: 16, width: 35, resultsHeight: 180 };
  try {
    const saved = JSON.parse(localStorage.getItem(settingsKey) ?? "null") as Record<string, unknown> | null;
    const number = (value: unknown, min: number, max: number, initial: number) => typeof value === "number" && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : initial;
    return { simple: saved?.simple === true, autocomplete: saved?.autocomplete !== false, fontSize: number(saved?.fontSize, 12, 22, fallback.fontSize), width: number(saved?.width, 28, 55, 35), resultsHeight: number(saved?.resultsHeight, 140, 400, fallback.resultsHeight) };
  } catch { return fallback; }
}
type Props = { continuation?: { href: string; label: string }; catalogSuffix?: string; challenge?: string; review: boolean; solved: boolean; userId?: string; user: ShellUser | null; slug: string; title: string; category: string; level: Level; minutes: number; statement: string; objective: string; prerequisites: string[]; practiceGoals: string[]; previousExercises: PreviousExercise[]; activityType: ActivityType; constraints: string[]; hints: string[]; complexity: string; commonErrors: string[]; recentSubmissions: Activity[]; language: Language; lesson?: Lesson; runtimeMode: RuntimeMode; variantId: string; starter: string; initialCode: string; project?: ProjectDefinition; initialFiles?: ProjectFile[]; previousFiles?: ProjectFile[]; previousProject?: ProjectDefinition; previousStorageKey?: string; revision: number; examples: PublicExample[]; nextHref?: string; previousHref?: string; position: number; total: number; pathSlug?: string };

export function Workspace(props: Props) {
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  if (!hydrated) return <AppShell user={props.user} workspace header={<p className="text-sm font-medium">{props.title}</p>}>
    <main id="main-content" className="workspace-main">
      <div className="workspace-mobile-tabs" aria-hidden="true"><span className="flex min-h-11 flex-1 items-center justify-center text-sm">Enunciado</span><span className="flex min-h-11 flex-1 items-center justify-center text-sm">Código</span><span className="flex min-h-11 flex-1 items-center justify-center text-sm">Resultados</span></div>
      <div className="workspace-grid" style={{ "--statement-width": "35%" } as React.CSSProperties}>
        <section className="workspace-statement px-5 py-6 sm:px-7" aria-label="Enunciado"><Challenge exercise={props} /></section>
        <div className="hidden min-[1200px]:block" />
        <div className="workspace-editor-column"><p role="status" className="p-5 text-sm text-muted-foreground">Preparando tu editor…</p></div>
      </div>
    </main>
  </AppShell>;
  return <WorkspaceReady key={`${props.userId ?? "guest"}:${props.variantId}:${props.review}`} {...props} initialCode={props.review ? props.starter : props.initialCode} initialFiles={props.review ? props.project?.files : props.initialFiles} />;
}

function WorkspaceReady(props: Props) {
  const router = useRouter();
  const currentHref = exerciseHref(props.slug, props.language, props.pathSlug) + (props.catalogSuffix ?? "");
  const backHref = props.pathSlug
    ? `/rutas/${encodeURIComponent(props.pathSlug)}?lenguaje=${props.language}#paso-${encodeURIComponent(props.slug)}`
    : `/ejercicios?lenguaje=${props.language}${props.catalogSuffix ?? ""}`;
  const singleAction = props.level === "INITIATION" && !props.project;
  const commonErrors = uniqueHelp(props.commonErrors, props.hints);
  const storageKey = `itera:draft:${props.userId ?? "guest"}:${props.variantId}`;
  // Compartir el seguimiento permite recuperar un envío al salir del repaso.
  // Las copias del editor se mantienen aisladas mediante los hooks de borrador.
  const executionKey = `itera:execution:${props.userId ?? "guest"}:${props.variantId}`;
  const transferKey = `itera:transfer:${props.variantId}`;
  const recovery = useDraftRecovery(props.review ? "" : props.project ? `${storageKey}:legacy` : storageKey, { code: props.initialCode, revision: props.revision }, !!props.userId && !props.review, transferKey);
  const projectTemplate = props.project?.files ?? [];
  const projectRecovery = useProjectDraftRecovery(props.review ? "" : props.project ? storageKey : `${storageKey}:files-v2`, { files: props.initialFiles ?? projectTemplate, revision: props.revision }, projectTemplate, !!props.userId && !props.review, `${transferKey}:files-v2`, props.project?.entrypoint);
  const [projectFiles, setProjectFiles] = useState(projectRecovery.initialFiles);
  const projectFilesRef = useRef(projectFiles);
  const initialEntry = props.project ? projectFiles.find(file => file.path === props.project!.entrypoint)?.content ?? "" : recovery.initialCode;
  const [activeFile, setActiveFile] = useState(props.project?.entrypoint ?? "");
  const [code, setCode] = useState(initialEntry);
  const codeRef = useRef(code);
  const revision = useRef(props.revision);
  const [displayRevision, setDisplayRevision] = useState(props.revision);
  const lastSaved = useRef(props.initialCode);
  const lastSavedFiles = useRef(cloneProjectFiles(props.initialFiles ?? projectTemplate));
  const saving = useRef(false);
  const conflict = useRef(false);
  const retryDelay = useRef(900);
  const [saveTick, setSaveTick] = useState(0);
  const [draftState, setSaveState] = useState(recovery.pending || projectRecovery.pending ? "Pendiente de recuperar" : props.userId ? (props.project ? sameProjectFiles(projectFiles, props.initialFiles ?? projectTemplate) : code === props.initialCode) ? "Guardado" : "Pendiente de sincronizar" : "En este navegador");
  const saveState = props.review ? "Repaso temporal" : draftState;
  const [saveError, setSaveError] = useState("");
  const [syncError, setSyncError] = useState("");
  const [navigation, setNavigation] = useState<{ tab: string } | null>(null);
  const mobileTab = navigation?.tab ?? "statement";
  const [layout] = useState(readLayout);
  const [simple, setSimple] = useState(layout.simple);
  const [autocomplete, setAutocomplete] = useState(layout.autocomplete);
  const canSuggest = !simple && props.language === "python";
  const [fontSize, setFontSize] = useState(layout.fontSize);
  const statementSize = usePanelSize(layout.width, 28, 55);
  const resultSize = usePanelSize(layout.resultsHeight, 140, 400);
  const width = statementSize.value;
  const resultsHeight = resultSize.value;
  const savedWidth = statementSize.committed;
  const savedResultsHeight = resultSize.committed;
  const [wideCode, setWideCode] = useState(false);
  const [resultsCollapsed, setResultsCollapsed] = useState(false);
  const focused = wideCode && resultsCollapsed;
  const focusLabel = focused ? "Salir de concentración" : "Concentración";
  const statementLabel = wideCode ? "Ver enunciado" : "Ocultar enunciado";
  const resultsPanel = useRef<HTMLDivElement>(null);
  const toggleResults = useCallback(() => setResultsCollapsed(value => !value), []);
  const codePanel = useRef<HTMLDivElement>(null);
  const editor = useRef<{ focus(): void } | null>(null);
  const connectEditor = useCallback((target: { focus(): void } | null) => {
    editor.current = target;
    // Si Monaco terminó de cargar, completar solo un salto que siga pendiente.
    if (target && document.activeElement === codePanel.current) target.focus();
  }, []);
  const grid = useRef<HTMLDivElement>(null);
  const editorColumn = useRef<HTMLDivElement>(null);
  const execution = useExecution({ key: executionKey, variantId: props.variantId });
  const { result, busy, request } = execution;
  const error = busy ? "" : execution.error;
  const executionNotice = [busy ? execution.error : "", execution.storageError].filter(Boolean).join(" ");
  const codeChanged = !!request && (request.files ? !sameProjectFiles(request.files, projectFiles) : request.code !== code);
  const [hintCount, setHintCount] = useState(0);
  // Al mostrar la última pista desaparece el botón que tenía el foco.
  const focusLastHint = useCallback((heading: HTMLHeadingElement | null) => heading?.focus(), []);
  function revealHint() {
    setHintCount(hintCount + 1);
    recordHint(props.variantId, hintCount).catch(() => setSaveError("No se pudo registrar el uso de la pista."));
  }
  const [solution, setSolution] = useState<{ code?: string; files?: ProjectFile[]; explanation?: string; error?: string } | null>(null);
  const [solutionBusy, setSolutionBusy] = useState(false);
  const saveNotice = [saveError, syncError, recovery.error, projectRecovery.error].filter(Boolean).join(" ");

  useEffect(() => {
    if (props.userId && !props.review) void rememberPractice({ variantId: props.variantId, language: props.language, pathSlug: props.pathSlug }).catch(() => setSaveError("No se pudo guardar dónde continuar. Tu código se conserva por separado."));
  }, [props.userId, props.variantId, props.language, props.pathSlug, props.review]);

  useEffect(() => { try { localStorage.setItem(settingsKey, JSON.stringify({ simple, autocomplete, fontSize, width: savedWidth, resultsHeight: savedResultsHeight })); } catch {} }, [simple, autocomplete, fontSize, savedWidth, savedResultsHeight]);
  // Cada salto es explícito, incluso si en escritorio la última sección era la misma.
  // No cambiar el foco al llegar un resultado mientras la persona sigue escribiendo.
  useLayoutEffect(() => {
    if (!navigation) return;
    const mobile = window.matchMedia("(width < 1200px)").matches;
    if (mobile) window.scrollTo({ top: 0, behavior: "instant" });
    if (navigation.tab === "code") {
      (editor.current ?? codePanel.current)?.focus();
    } else if (navigation.tab === "results" && (mobile || !codePanel.current?.contains(document.activeElement))) {
      resultsPanel.current?.focus({ preventScroll: true });
    }
  }, [navigation]);

  const returnToCode = useCallback(() => setNavigation({ tab: "code" }), []);
  function handleReturn(event: React.KeyboardEvent) {
    // Los diálogos usan portales: Escape les pertenece hasta que se cierren.
    if (event.key !== "Escape" || event.repeat || event.defaultPrevented || event.nativeEvent.isComposing || !event.currentTarget.contains(event.target as Node)) return;
    event.preventDefault();
    returnToCode();
  }

  function preserveGuestCode() {
    if (!props.userId) {
      if (props.project) projectRecovery.preserveGuest(projectFilesRef.current);
      else { try { sessionStorage.setItem(transferKey, codeRef.current); } catch {} }
    }
  }

  function updateCode(value: string) {
    if (recovery.pending || projectRecovery.pending) return;
    if (props.project) {
      const bytes = new TextEncoder().encode(value).byteLength;
      const otherBytes = projectFilesRef.current.filter(file => file.path !== activeFile).reduce((total, file) => total + new TextEncoder().encode(file.content).byteLength, 0);
      if (bytes > projectLimits.fileBytes || otherBytes + bytes > projectLimits.totalBytes) { setSaveError("El proyecto admite hasta 64 KiB por archivo y 256 KiB en total."); return; }
      const next = projectFilesRef.current.map(file => file.path === activeFile ? { ...file, content: value } : file);
      projectFilesRef.current = next; setProjectFiles(next); projectRecovery.setFiles(next);
      projectRecovery.persist(next, revision.current, lastSavedFiles.current);
    } else if (value.length > 30000) { setSaveError("El editor admite hasta 30 000 caracteres."); return; }
    codeRef.current = value; setCode(value);
    if (!props.project) recovery.persist(value, revision.current, lastSaved.current);
    if (props.userId && !conflict.current) setSaveState("Pendiente de sincronizar");
  }

  function selectProjectFile(path: string) {
    const next = projectFilesRef.current.find(file => file.path === path);
    if (!next) return;
    setActiveFile(path); codeRef.current = next.content; setCode(next.content);
  }

  function recoverCode(copy: DraftCopy) {
    recovery.resolve(copy, { code: codeRef.current, revision: revision.current }, lastSaved.current);
    codeRef.current = copy.code; setCode(copy.code);
    setSaveState(props.userId ? copy.code === lastSaved.current ? "Guardado" : "Pendiente de sincronizar" : "En este navegador");
  }

  function recoverProject(copy: ProjectDraftCopy) {
    projectRecovery.resolve(copy, projectFilesRef.current, revision.current, lastSavedFiles.current);
    projectFilesRef.current = cloneProjectFiles(copy.files); setProjectFiles(projectFilesRef.current);
    const selected = projectEditorSelection(copy.files, activeFile);
    setActiveFile(selected.path); codeRef.current = selected.content; setCode(selected.content);
    setSaveState(props.userId ? sameProjectFiles(copy.files, lastSavedFiles.current) ? "Guardado" : "Pendiente de sincronizar" : "En este navegador");
  }

  function resetTemplate() {
    if (recovery.pending || projectRecovery.pending) return;
    if (props.project) recoverProject({ files: cloneProjectFiles(props.project.files), revision: revision.current, source: "local" });
    else updateCode(props.starter);
  }

  function offerPreviousProject() {
    if (!props.previousFiles || !props.project || projectRecovery.pending) return;
    const current = cloneProjectFiles(projectFilesRef.current);
    let previousFiles = props.previousFiles;
    if (props.previousProject && props.previousStorageKey) {
      try {
        const raw = localStorage.getItem(props.previousStorageKey);
        const restored = parseStoredProjectDraft(raw, props.previousProject.files, props.previousProject.entrypoint);
        if (restored) previousFiles = restored.files;
        else if (raw) setSaveError("La copia local del hito anterior tiene un formato desconocido. Se conserva sin aplicar.");
      }
      catch { setSaveError("No se pudo leer la copia del hito anterior; se conserva su versión guardada."); }
    }
    const prior = new Map(previousFiles.map(file => [file.path, file]));
    const copied = current.map(file => {
      const source = prior.get(file.path);
      return !file.readOnly && source && !source.readOnly ? { ...file, content: source.content } : file;
    });
    if (sameProjectFiles(current, copied)) { setSaveError("No hay archivos editables coincidentes para copiar del hito anterior."); return; }
    projectRecovery.offerCopies([
      { files: current, revision: revision.current, source: "local" },
      { files: copied, revision: revision.current, source: "previous" },
    ]);
    setSaveError("");
  }

  useEffect(() => {
    const changed = props.project ? !sameProjectFiles(projectFiles, lastSavedFiles.current) : code !== lastSaved.current;
    if (props.review || !props.userId || recovery.pending || projectRecovery.pending || conflict.current || !changed) return;
    const timer = setTimeout(async () => {
      if (saving.current) return;
      saving.current = true; setSaveState("Guardando…");
      try {
        const submittedFiles = props.project ? cloneProjectFiles(projectFiles) : undefined;
        const saved = await saveDraft({ variantId: props.variantId, ...(submittedFiles ? { files: submittedFiles } : { code }), revision: revision.current });
        const feedback = draftSaveFeedback(saved, retryDelay.current);
        conflict.current = feedback.blocked; retryDelay.current = feedback.delay;
        setSyncError(feedback.error);
        if ("revision" in saved && saved.revision !== undefined) {
          revision.current = saved.revision;
          if (submittedFiles) lastSavedFiles.current = submittedFiles;
          else lastSaved.current = code;
          setDisplayRevision(saved.revision);
          const stillSame = submittedFiles ? sameProjectFiles(projectFilesRef.current, submittedFiles) : codeRef.current === code;
          setSaveState(stillSame ? "Guardado" : "Pendiente de sincronizar");
          if (submittedFiles) projectRecovery.persist(projectFilesRef.current, revision.current, submittedFiles);
          else recovery.persist(codeRef.current, revision.current, lastSaved.current);
        } else { setSaveState("Copia local"); }
      } catch {
        const feedback = draftSaveFeedback(temporaryDraftFailure, retryDelay.current);
        retryDelay.current = feedback.delay; setSaveState("Copia local"); setSyncError(feedback.error);
      }
      finally { saving.current = false; setSaveTick(t => t + 1); }
    }, retryDelay.current);
    return () => clearTimeout(timer);
    // persist lee las alternativas del navegador en cada escritura.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, projectFiles, saveTick, props.userId, props.variantId, storageKey, recovery.pending, projectRecovery.pending]);

  function execute(mode: "examples" | "submit" | "tests" | "custom", custom?: PracticeCase) {
    if (busy || recovery.pending || projectRecovery.pending || (mode === "tests" && !props.project?.testEntrypoint)) return;
    if (!props.userId) { preserveGuestCode(); router.push(`/iniciar-sesion?volver=${encodeURIComponent(currentHref)}`); return; }
    setNavigation({ tab: "results" });
    setResultsCollapsed(false);
    resultsPanel.current?.scrollTo({ top: 0 });
    execution.start(props.project ? "" : codeRef.current, mode, props.project ? projectFilesRef.current : undefined, custom);
  }

  async function loadSolution() {
    if (solution?.code || solution?.files || solutionBusy) return;
    setSolutionBusy(true);
    try { setSolution(await revealSolution(props.variantId)); }
    catch { setSolution({ error: "No pudimos cargar la solución. Inténtalo de nuevo." }); }
    finally { setSolutionBusy(false); }
  }


  return <AppShell user={props.user} workspace header={
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <Link href={backHref} className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground hover:text-foreground" aria-label={props.pathSlug ? "Volver a la ruta" : "Volver a ejercicios"}><ArrowLeft className="size-4" /><span className="hidden sm:inline">{props.pathSlug ? "Mi ruta" : "Ejercicios"}</span></Link>
          <ChevronRight className="hidden size-3 shrink-0 text-muted-foreground sm:block" /><span className="min-w-0 flex-1 truncate text-sm font-medium" title={props.title}>{props.title}</span>
         <div className="ml-auto flex shrink-0 items-center gap-1">
            {props.pathSlug && props.position > 0 && <span className="px-1 text-xs tabular-nums text-muted-foreground"><span className="sr-only">Ejercicio </span>{props.position} de {props.total}</span>}
           <nav aria-label="Navegación entre ejercicios" className="flex items-center">
             {props.previousHref ? <Button asChild variant="ghost" size="icon" className="size-8"><Link href={props.previousHref} aria-label="Ejercicio anterior" title="Ejercicio anterior"><ChevronLeft /></Link></Button> : <Button variant="ghost" size="icon" className="size-8" disabled aria-label="No hay ejercicio anterior" title="No hay ejercicio anterior"><ChevronLeft /></Button>}
             {props.nextHref ? <Button asChild variant="ghost" size="icon" className="size-8"><Link href={props.nextHref} aria-label="Ejercicio siguiente" title="Ejercicio siguiente"><ChevronRight /></Link></Button> : <Button variant="ghost" size="icon" className="size-8" disabled aria-label="No hay ejercicio siguiente" title="No hay ejercicio siguiente"><ChevronRight /></Button>}
           </nav>
            {!props.userId && <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex"><Link onClick={preserveGuestCode} href={`/registro?volver=${encodeURIComponent(currentHref)}`}>Crear cuenta para practicar</Link></Button>}
         </div>
      </div>
    }>
    <main id="main-content" className="workspace-main">
      <p className="sr-only" role="status">Borrador: {saveNotice || saveState}</p>
      {(recovery.pending || projectRecovery.pending) && <p role="status" className="bg-surface px-4 py-2 text-sm min-[1200px]:hidden">Hay copias pendientes de comparar. Abre la sección Código para elegir cuál continuar.</p>}
      <LayoutGroup id="workspace-sections"><div className="workspace-mobile-tabs" role="group" aria-label="Secciones del ejercicio">{[{id:"statement",name:"Enunciado"},{id:"code",name:"Código"},{id:"results",name:"Resultados"}].map(tab=><button className="relative isolate" key={tab.id} onClick={()=>setNavigation({ tab: tab.id })} aria-pressed={mobileTab === tab.id} aria-controls={`workspace-${tab.id}`}>{mobileTab === tab.id && <Selection id="workspace-selection" className="bg-control shadow-control" />}{tab.name}</button>)}</div></LayoutGroup>
      <div ref={grid} className="workspace-grid" data-wide-code={wideCode} style={{"--statement-width":`${width}%`} as React.CSSProperties}>
        <section id="workspace-statement" className={cn("workspace-statement px-5 py-6 sm:px-7 min-[1200px]:block", mobileTab !== "statement" && "hidden")} aria-label="Enunciado">
          <Challenge exercise={props} />
          {!props.userId && <p className="mt-4 text-sm leading-6 text-muted-foreground">Puedes explorar y escribir un borrador aquí. Para ejecutar código y guardar tu progreso necesitas una cuenta. Tu borrador se conserva en este navegador.</p>}
          <Button variant="outline" className="mt-6 w-full min-[1200px]:hidden" onClick={returnToCode}>Ir al código<ArrowRight /></Button>
          {props.solved && <p className="my-4 text-sm leading-6">
            {props.review && <>Repaso temporal. Al salir se descartan los cambios y se conservan los envíos.
              {props.continuation && <Link className="text-link my-2 flex w-fit" href={props.continuation.href}>{props.continuation.label}</Link>}
            </>}
            <Link className="text-link" href={currentHref + (props.review ? "" : "&repaso=1")}>
              {props.review ? "Volver a mi borrador" : "Reintentar desde cero"}
            </Link>
          </p>}
          <Tabs defaultValue="help" className="workspace-reference">
            <TabsList aria-label="Recursos del ejercicio" className="flex w-full">
              <TabsTrigger value="help" className="flex-1 font-bold">Ayudas</TabsTrigger>
              <TabsTrigger value="tools" className="flex-1 font-bold">Herramientas</TabsTrigger>
            </TabsList>
            <TabsContent value="help" forceMount className="data-[state=inactive]:hidden">
              <LearningGuide title={props.title} statement={props.statement} objective={props.objective} prerequisites={props.prerequisites} practiceGoals={props.practiceGoals} previousExercises={props.previousExercises} collapsibleTheory={props.language === "python"}>
                {props.lesson && <ModuleLesson lesson={props.lesson} language={props.language} />}
                {props.complexity.trim() && <ExerciseNotes complexity={props.complexity} commonErrors={[]} />}
              </LearningGuide>
              {(props.hints.length > 0 || commonErrors.length > 0) && <section aria-label="Pistas" onKeyDown={handleReturn}>
                {props.hints.length > 0 && <Disclosure
                  triggerClassName="help-row"
                  title={<><Lightbulb aria-hidden="true" />{hintCount ? "Pistas" : "Mostrar una pista"}
                    <span aria-hidden="true" className="ml-auto text-sm tabular-nums text-muted-foreground">{hintCount} / {props.hints.length}</span>
                  </>}
                  onOpenChange={open => { if (open && !hintCount) revealHint(); }}
                >
                  <div className="help-hints">
                    <div aria-live="polite">
                      {props.hints.slice(0, hintCount).map((hint, index) => <MotionReveal key={index}>
                        <h3 tabIndex={-1} ref={index > 0 && index === props.hints.length - 1 ? focusLastHint : undefined} className="text-sm font-bold text-primary-text">Pista {index + 1}</h3>
                        <p className="mt-1 mb-3 leading-7">{hint}</p>
                      </MotionReveal>)}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {hintCount < props.hints.length && <Button variant="outline" size="sm" onClick={revealHint}><Plus />Mostrar otra pista</Button>}
                      <Button variant="ghost" size="sm" className="hidden min-[1200px]:inline-flex" onClick={returnToCode} aria-controls="workspace-code" aria-keyshortcuts="Escape" title="Volver al código (Esc)">Volver al código<ArrowRight /></Button>
                    </div>
                  </div>
                </Disclosure>}
                {commonErrors.length > 0 && <Disclosure triggerClassName="help-row" title={<><CircleAlert aria-hidden="true" />Revisar errores comunes</>}>
                  <div className="help-errors"><ExerciseNotes complexity="" commonErrors={commonErrors} /></div>
                </Disclosure>}
              </section>}
              <Disclosure
                triggerClassName="help-row"
                title={<><FileCode2 aria-hidden="true" />Ver solución explicada</>}
                onOpenChange={open => { if (open) void loadSolution(); }}
              >
                <div className="py-4 [overflow-wrap:anywhere]">
                  {solutionBusy ? <p role="status" className="text-sm text-muted-foreground">Cargando la solución…</p>
                    : solution?.error ? <>
                      <p role="alert" className="text-sm text-destructive">{solution.error}</p>
                      <Button className="mt-4" variant="secondary" onClick={() => void loadSolution()}>Reintentar</Button>
                    </> : solution && <>
                      <p className="mb-4 text-sm text-muted-foreground">Leerla no marca el ejercicio como resuelto.</p>
                      <p className="whitespace-pre-line text-base leading-7">{solution.explanation}</p>
                      {(solution.files ?? [{ path: undefined, content: solution.code ?? "" }]).map(file =>
                        <div key={file.path ?? "solution"} className="mt-4">
                          {file.path && <h3 className="text-sm font-semibold">{file.path}</h3>}
                          <pre className="code-block mt-2 max-h-80 bg-editor-background">{file.content}</pre>
                          <CopySolutionButton code={file.content} filename={file.path} />
                        </div>
                      )}
                    </>}
                </div>
              </Disclosure>
            </TabsContent>
            <TabsContent value="tools" forceMount className="data-[state=inactive]:hidden">
              {props.userId && !props.project && <PersonalCase example={props.examples[0]} mode={props.runtimeMode}
                disabled={busy || recovery.pending || !code.trim()} run={data => execute("custom", data)} />}
              <StudyTools advanced={props.level === "ADVANCED"} />
              {props.userId && <Notebook userId={props.userId} slug={props.slug} language={props.language} />}
            </TabsContent>
            {props.challenge && <Disclosure triggerClassName="help-row" title="Reto de cierre del módulo" defaultOpen={props.solved}>
              <p className="pb-3 leading-7">{props.challenge}</p>
              <p className="pb-3 text-sm text-muted-foreground">Practica sin pistas. Esta variante opcional queda fuera de la evaluación.</p>
            </Disclosure>}
          </Tabs>
          {!props.userId && <Link onClick={preserveGuestCode} href={`/registro?volver=${encodeURIComponent(currentHref)}`} className="text-link mt-5 text-xs sm:hidden">Crear cuenta para practicar<ArrowRight className="size-3.5" /></Link>}
        </section>
        <div role="separator" aria-label="Ajustar ancho de los paneles" aria-orientation="vertical" aria-valuenow={width} aria-valuemin={28} aria-valuemax={55} aria-valuetext={`${Math.round(width)} % del ancho`} tabIndex={0} className="panel-resizer hidden cursor-col-resize items-center justify-center min-[1200px]:flex" onKeyDown={event=>{if(event.key==="ArrowLeft"||event.key==="ArrowRight"){event.preventDefault();statementSize.step(event.key==="ArrowRight"?1:-1);}}} onPointerDown={event=>event.currentTarget.setPointerCapture(event.pointerId)} onPointerMove={event=>{if(event.currentTarget.hasPointerCapture(event.pointerId)&&grid.current){const rect=grid.current.getBoundingClientRect();statementSize.move((event.clientX-rect.left)/rect.width*100);}}} onPointerUp={event=>{statementSize.finish();event.currentTarget.releasePointerCapture(event.pointerId);}} onLostPointerCapture={statementSize.finish} onPointerCancel={statementSize.finish}><GripVertical className="size-3 shrink-0 text-muted-foreground" /></div>
        <div ref={editorColumn} className="workspace-editor-column min-w-0" style={{"--results-height":`${resultsHeight}px`} as React.CSSProperties}>
          <div ref={codePanel} id="workspace-code" tabIndex={-1} aria-label="Tu código" className={cn("workspace-code",mobileTab !== "code" && "hidden")}>
            <div className="workspace-toolbar flex min-h-12 shrink-0 flex-wrap items-center gap-x-2 px-3 py-1">
              <Button variant="ghost" size="icon" className="hidden min-[1200px]:inline-flex" aria-label={statementLabel} title={statementLabel}
                aria-controls="workspace-statement" aria-expanded={!wideCode} onClick={() => setWideCode(value => !value)}>
                {wideCode ? <PanelLeftOpen /> : <PanelLeftClose />}
              </Button>
              <span className="sr-only sm:not-sr-only sm:text-sm">{props.project ? "Archivos del proyecto" : "Tu solución"}</span>
              <span className="text-xs font-medium"><span className="sr-only">Lenguaje del ejercicio: </span>{languageNames[props.language]}</span>
              {props.project && <>
                <label className="sr-only" htmlFor="project-file">Archivo del proyecto</label>
                <select id="project-file" value={activeFile} onChange={event => selectProjectFile(event.target.value)} className="min-h-11 max-w-40 truncate rounded-md bg-surface-secondary px-2 text-xs font-medium md:min-h-8">
                  {projectFiles.map(file => <option key={file.path} value={file.path}>{file.path}{file.readOnly ? " · lectura" : ""}</option>)}
                </select>
              </>}
              <span className="ml-auto flex items-center gap-1.5 text-xs text-muted-foreground">{saveState === "Guardado" && <Check className="size-3" />}{saveState}</span>
              <div className="flex items-center gap-1 max-sm:ml-auto">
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
                <EditorOptions fontSize={fontSize} onFontSize={setFontSize} code={code} onReset={resetTemplate}
                  simple={simple} singleAction={singleAction} autocomplete={canSuggest ? autocomplete : undefined} onAutocomplete={setAutocomplete}
                  onPrevious={props.project && !props.review && props.previousFiles ? offerPreviousProject : undefined}
                  project={!!props.project} pending={recovery.pending || projectRecovery.pending} busy={busy} />
              </div>
            </div>
            {saveNotice && <p role="alert" className="border-b bg-surface px-4 py-3 text-xs leading-6">{saveNotice}</p>}
            {props.project ? <ProjectDraftRecovery pending={projectRecovery.pending} copies={projectRecovery.copies} current={{ files: projectFiles, revision: displayRevision, source: "local" }} unknownRaw={projectRecovery.unknownRaw} onChoose={recoverProject} /> : <DraftRecovery pending={recovery.pending} copies={recovery.copies} current={{ code, revision: displayRevision, source: "local" }} onChoose={recoverCode} />}
            <div className="editor-region">{simple ? <textarea ref={connectEditor} aria-label={`${props.project ? `Editor sencillo de ${activeFile}` : `Editor sencillo de ${languageNames[props.language]}`}`} readOnly={recovery.pending || projectRecovery.pending || !!projectFiles.find(file=>file.path===activeFile)?.readOnly} className="h-full w-full resize-none bg-editor-background px-5 py-5 font-mono leading-7 focus-visible:-outline-offset-2" style={{fontSize}} value={code} onChange={event=>updateCode(event.target.value)} onKeyDown={event=>{if(event.key === "Enter" && (event.ctrlKey || event.metaKey) && !event.nativeEvent.isComposing){event.preventDefault();if(!event.repeat && code.trim()) void execute(singleAction || event.shiftKey ? "submit" : "examples");}}} spellCheck={false} autoCapitalize="off" autoCorrect="off" /> :
              <CodeEditor focusRef={connectEditor} code={code} autocomplete={autocomplete} readOnly={recovery.pending || projectRecovery.pending || !!projectFiles.find(file=>file.path===activeFile)?.readOnly} language={props.language} modelPath={props.project ? `${props.variantId}/${activeFile}` : undefined} onChange={updateCode} fontSize={fontSize} onRun={()=>execute(singleAction ? "submit" : "examples")} onSubmit={()=>execute("submit")} />}</div>
          </div>
          <div className={cn("workspace-actions flex shrink-0 flex-wrap items-center justify-end gap-2 px-4 py-3 min-[1200px]:flex",mobileTab === "statement" && "hidden")}>
            <p id="execution-help" className="mr-auto text-xs leading-6 text-muted-foreground">{singleAction ? "Comprobar guarda tu avance si aciertas." : "Solo «Comprobar solución» guarda tu avance."}{props.project?.testEntrypoint && " Tus pruebas no verifican la cobertura."}{!props.userId && " Para ejecutar, inicia sesión. Tu código queda en este navegador."}</p>
            {props.project?.testEntrypoint && <Button aria-describedby="execution-help" className="min-w-0 flex-1 whitespace-normal px-2 text-xs sm:flex-none sm:px-3" variant="secondary" disabled={busy || recovery.pending || projectRecovery.pending} onClick={()=>execute("tests")}><Play data-icon="inline-start" />Ejecutar mis pruebas</Button>}
            {!singleAction && <Button aria-describedby="execution-help" className="min-w-0 flex-1 whitespace-normal px-2 text-xs [&_svg]:hidden min-[380px]:[&_svg]:block sm:flex-none sm:px-3" variant="outline" disabled={busy || recovery.pending || projectRecovery.pending || (!props.project && !code.trim())} onClick={()=>execute("examples")}><Play data-icon="inline-start" />Ejecutar ejemplos</Button>}
            <Button aria-describedby="execution-help" className="min-w-0 flex-1 whitespace-normal px-2 text-xs [&_svg]:hidden min-[380px]:[&_svg]:block sm:flex-none sm:px-3" loading={busy} disabled={recovery.pending || projectRecovery.pending || (!props.project && !code.trim())} onClick={()=>execute("submit")}><Check data-icon="inline-start" />Comprobar solución</Button>
          </div>
          {!resultsCollapsed && <div role="separator" aria-label="Ajustar altura de resultados" aria-orientation="horizontal" aria-valuenow={resultsHeight} aria-valuemin={140} aria-valuemax={400} aria-valuetext={`${resultsHeight} píxeles`} tabIndex={0} className="panel-resizer hidden h-[7px] shrink-0 cursor-row-resize items-center justify-center min-[1200px]:flex" onKeyDown={event=>{if(event.key==="ArrowUp"||event.key==="ArrowDown"){event.preventDefault();resultSize.step(event.key==="ArrowUp"?20:-20);}}} onPointerDown={event=>event.currentTarget.setPointerCapture(event.pointerId)} onPointerMove={event=>{if(event.currentTarget.hasPointerCapture(event.pointerId)&&editorColumn.current){const rect=editorColumn.current.getBoundingClientRect();resultSize.move(rect.bottom-event.clientY);}}} onPointerUp={event=>{resultSize.finish();event.currentTarget.releasePointerCapture(event.pointerId);}} onLostPointerCapture={resultSize.finish} onPointerCancel={resultSize.finish}><GripHorizontal className="size-3 text-muted-foreground" /></div>}
           <div ref={resultsPanel} id="workspace-results" tabIndex={-1} onKeyDown={handleReturn} data-collapsed={resultsCollapsed} className={cn("workspace-results min-[1200px]:block",mobileTab !== "results" && "hidden")}>
             <Results result={result} request={request} codeChanged={codeChanged} busy={busy} error={error} notice={executionNotice}
               nextHref={props.continuation?.href ?? backHref} nextLabel={props.continuation?.label ?? (props.pathSlug ? "Volver a la ruta" : "Volver a ejercicios")}
               reviewHref={props.review ? undefined : `${currentHref}&repaso=1`}
               collapsed={resultsCollapsed} onToggle={toggleResults} onReturnToCode={returnToCode} runtimeMode={props.runtimeMode} />
           </div>
        </div>
      </div>
    </main>
  </AppShell>;
}

const Challenge = memo(function Challenge({ exercise: props }: { exercise: Props }) {
  const conditions = exerciseConditions(props.constraints, props.statement, props.language);
  return <div className="challenge-sheet">
    <h1 className="text-2xl leading-tight font-semibold tracking-[-0.035em]">{props.title}</h1><div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted-foreground"><span className="font-medium text-foreground">{props.activityType === "PRACTICE" || props.activityType === "INTEGRATION" ? "Desafío independiente" : activityNames[props.activityType]}</span><Badge>{levelNames[props.level]}</Badge><span className="flex items-center gap-1.5"><Clock3 className="size-3.5" />{props.minutes} min orientativos</span></div>
    <h2 className="mt-6 text-base font-semibold">Tu reto</h2><Statement text={props.statement} editorialHeadings={props.language === "python"} inlineCode={props.language === "python"} />
    {conditions.length > 0 && <section className="mt-5" aria-label="Condiciones del ejercicio"><h3 className="text-sm font-semibold">Condiciones</h3><ul className="mt-2 list-disc space-y-1 pl-4 text-base leading-7 text-muted-foreground">{conditions.map(constraint => <li key={constraint}>{constraint}</li>)}</ul></section>}
    <Examples examples={props.examples} runtimeMode={props.runtimeMode} readableJson={props.language === "python"} />
  </div>;
});
