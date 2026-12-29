"use client";

import { useEffect, useReducer, useState } from "react";
import { browserExecution } from "@/lib/browser-execution";
import { BrowserNotebook, downloadCopy } from "@/lib/browser-notebook";
import { activityKey, personalFiles } from "@/lib/browser-work";
import { trialRef, type Trial } from "@/lib/browser-trials";
import { projectDraft } from "@/lib/python-project";
import { validateProjectSnapshot, type ProjectFile } from "@/lib/project";
import { lessonHref, lessonRef, lessons, type BrowserLesson } from "@/lib/browser-route";
import { ShellFrame } from "@/components/shell-frame";
import { Button } from "@/components/ui/button";
import { Disclosure } from "@/components/arc/disclosure";
import { useExecutionEvents } from "./use-execution";
import { useCompletion } from "./practice-completion";
import { WorkspaceFrame, WorkspaceReady, type WorkspaceProps } from "./workspace-view";

type Lesson = BrowserLesson | Trial;
const reference = (lesson: Lesson) => "kind" in lesson ? trialRef(lesson) : lessonRef(lesson);

function exerciseProps(lesson: Lesson): WorkspaceProps {
  if ("kind" in lesson) {
    const project = lesson.kind === "project" ? lesson.project : undefined;
    return {
      ...lesson, exerciseId: lesson.slug, variantId: lesson.slug, position: 0, total: 0, project,
      language: "python", category: project ? "Proyecto" : "Entrenamiento", activityType: "PRACTICE",
      runtimeMode: project ? "FUNCTION" : "PROGRAM", revision: 0, initialCode: lesson.starter, user: null,
      progress: { count: 0, moduleComplete: false }, solved: false, favorite: false, review: false,
      helpUsed: false, hasAlternative: false, prerequisites: [], recentSubmissions: [], constraints: [],
      complexity: "", practiceGoals: [lesson.objective], previousExercises: [],
      lesson: { title: lesson.title, objective: lesson.objective, theory: lesson.theory, example: "" },
      examples: lesson.kind === "project" ? lesson.examples : [], preview: lesson.kind,
      predictionProgram: lesson.kind === "prediction" ? lesson.program : undefined,
    };
  }
  const index = lessons.findIndex(item => item.slug === lesson.slug);
  const previous = lessons[index - 1];
  const next = lessons[index + 1];
  return {
    ...lesson, exerciseId: lesson.slug, variantId: lesson.slug, position: index + 1, total: lessons.length,
    language: "python", pathSlug: "excursion", category: "Fundamentos", activityType: "GUIDED", level: "INITIATION",
    runtimeMode: lesson.mode, minutes: 4, revision: 0, initialCode: lesson.starter, user: null,
    progress: { count: 0, moduleComplete: false }, solved: false, favorite: false, review: false,
    helpUsed: false, hasAlternative: false, prerequisites: [], recentSubmissions: [], constraints: [],
    complexity: "", commonErrors: [lesson.mistake], practiceGoals: [lesson.objective],
    lesson: { title: lesson.title, objective: lesson.objective, theory: lesson.theory, example: lesson.example },
    previousExercises: previous ? [{ title: previous.title, href: lessonHref(previous) }] : [],
    previousHref: previous && lessonHref(previous), nextHref: next && lessonHref(next),
    examples: lesson.cases.map(([input, expected, explanation]) => lesson.mode === "PROGRAM"
      ? { input: String(input), expected: String(expected), explanation } : { input, expected, explanation }),
  };
}

export function BrowserWorkspace({ slug, trial }: { slug: string; trial?: Trial }) {
  const lesson = trial ?? lessons.find(item => item.slug === slug)!;
  const props = exerciseProps(lesson);
  return <WorkspaceFrame exercise={props} shell={ShellFrame}>
    <OpenWorkspace key={slug} lesson={lesson} exercise={props} />
  </WorkspaceFrame>;
}

function OpenWorkspace({ lesson, exercise }: { lesson: Lesson; exercise: WorkspaceProps }) {
  const [book, setBook] = useState<BrowserNotebook>();
  const [, refresh] = useReducer(value => value + 1, 0);
  useEffect(() => {
    let mounted = true;
    const notebook = new BrowserNotebook(reference(lesson), () => { if (mounted) refresh(); });
    void notebook.open().then(() => { if (mounted) setBook(notebook); });
    const focus = () => void notebook.refresh();
    const beforeUnload = (event: BeforeUnloadEvent) => {
      if (notebook.dirty) { event.preventDefault(); event.returnValue = true; }
    };
    window.addEventListener("focus", focus);
    window.addEventListener("beforeunload", beforeUnload);
    return () => {
      mounted = false;
      window.removeEventListener("focus", focus);
      window.removeEventListener("beforeunload", beforeUnload);
      notebook.close();
    };
  }, [lesson]);
  if (!book) return <main id="main-content" role="status" className="p-6">Recuperando el borrador…</main>;
  return <LocalEditor exercise={exercise} lesson={lesson} book={book} />;
}

function LocalEditor({ lesson, exercise, book }: { lesson: Lesson; exercise: WorkspaceProps; book: BrowserNotebook }) {
  const [tracker] = useState(() => browserExecution(lesson, book));
  useEffect(() => {
    void tracker.prepare();
    function leave(event: PageTransitionEvent) {
      if (!event.persisted) tracker.dispose();
    }
    window.addEventListener("pagehide", leave);
    return () => {
      window.removeEventListener("pagehide", leave);
      tracker.dispose();
    };
  }, [tracker]);
  const { project, preview } = exercise;
  const [activeFile, selectProjectFile] = useState(project?.entrypoint ?? (preview === "prediction" ? "respuesta.txt" : "main.py"));
  const [warning, warn] = useState("");
  const note = book.work?.note ?? "";
  const ref = reference(lesson);
  const solved = (item: Lesson) => !preview && book.progress.some(p => p.firstPass && activityKey(p.ref) === activityKey(reference(item)));
  const count = lessons.filter(solved).length;
  const next = lessons.find(item => item.slug !== lesson.slug && !solved(item));
  const events = useExecutionEvents(tracker);
  const { python, firstPass, notice } = tracker.getSnapshot();
  const execution = useCompletion(events, solved(lesson), firstPass);
  let files: ProjectFile[];
  try {
    files = project ? projectDraft(project, book.work?.files) : book.work?.files ?? [{ path: activeFile, content: lesson.starter }];
  } catch {
    return <main id="main-content" className="p-6">
      <p role="alert">El borrador no coincide con los archivos de esta plantilla. Se conserva la copia guardada.</p>
      <Button onClick={() => void book.download(downloadCopy)}>Descargar copia</Button>
    </main>;
  }
  const currentCode = () => files.find(file => file.path === activeFile)!.content;

  function update(value: string) {
    const nextFiles = files.map(file => file.path === activeFile && !file.readOnly ? { ...file, content: value } : file);
    try {
      if (project) validateProjectSnapshot(project, nextFiles);
      warn("");
      book.edit({ files: personalFiles(nextFiles), note });
    } catch { warn("El proyecto admite hasta 64 KiB por archivo y 256 KiB en total."); }
  }
  async function help(key: string) {
    if (!book.repository) throw new Error();
    await book.repository.record({ kind: "help", ref, opened: [key] });
  }
  const controls = <>
    <span role="status" className="text-xs font-semibold">{python === "ready" ? "Python listo" : python === "loading"
      ? "Cargando Python… Puedes escribir." : "Python no está disponible. Puedes seguir editando."}</span>
    {python === "unavailable" && <Button variant="outline" onClick={tracker.prepare}>Reintentar carga</Button>}
  </>;
  const recovery = <>
    {book.error && <div className="flex flex-wrap gap-2 p-2">
      <Button variant="outline" onClick={() => void book.open()}>Reintentar guardado</Button>
      <Button variant="outline" onClick={() => void book.download(downloadCopy)}>Descargar copia de lo disponible</Button>
    </div>}
    {!!book.alternatives.length && <Disclosure triggerClassName="help-row" title="Comparar borradores">
      <div className="max-h-36 overflow-auto">{book.alternatives.map(item =>
        <pre className="code-block" key={item.id}>{item.files.map(file => file.path + "\n" + file.content).join("\n")}{"\n"}{item.note}</pre>)}</div>
    </Disclosure>}
  </>;
  return <WorkspaceReady shell={ShellFrame} exercise={{
    ...exercise, solved: solved(lesson), progress: { count, moduleComplete: count === lessons.length },
    continuation: next ? { href: lessonHref(next), label: "Continuar · " + next.title } : { href: "/rutas", label: "Ver mi ruta" },
  }} draft={{
    code: currentCode(), pending: false, saveNotice: book.error || warning,
    activeFile, selectProjectFile, projectFiles: project ? files : [],
    saveState: book.error ? "Sin guardar" : book.dirty ? "Guardando…" : book.draft ? "Guardado en este navegador" : "Sin cambios",
    updateCode: update, resetTemplate: () => {
      warn("");
      if (project) book.edit({ files: personalFiles(project.files), note });
      else update(lesson.starter);
    },
    snapshot: () => project ? { code: "", files } : { code: currentCode() },
  }} execution={execution} recovery={recovery} local={{
    ready: python === "ready" && !!book.repository && !book.error && !book.dirty, status: controls, notice, stop: tracker.stop,
    notes: <label className="block font-bold">Mi apunte de este ejercicio
      <textarea value={note} onChange={event => book.edit({ files: personalFiles(files), note: event.target.value })} className="field mt-2 min-h-32 resize-y font-normal" maxLength={4000} />
    </label>,
  }} saveHint={async index => { await help("hint:" + index); return undefined; }}
    loadReasoning={async () => lesson.theory}
    solution={async () => {
      const { explanation } = await import("@/lib/browser-route-help");
      const answer = explanation(lesson.slug);
      if (answer) await help("solution");
      return answer;
    }} />;
}
