import { useEffect, useRef, useState } from "react";
import type { DraftCopy } from "@/lib/draft-recovery";
import { draftSaveFeedback, temporaryDraftFailure } from "@/lib/draft-sync";
import { cloneProjectFiles, projectLimits, type ProjectDefinition, type ProjectFile } from "@/lib/project";
import { parseStoredProjectDraft, projectEditorSelection, sameProjectFiles, type ProjectDraftCopy } from "@/lib/project-draft-recovery";
import { saveDraft } from "@/server/practice/actions";
import { useDraftRecovery } from "./use-draft-recovery";
import { useProjectDraftRecovery } from "./use-project-draft-recovery";

export type PracticeDraft = {
  variantId: string; userId?: string; review: boolean; revision: number; initialCode: string; starter: string;
  project?: ProjectDefinition; initialFiles?: ProjectFile[]; previousFiles?: ProjectFile[];
  previousProject?: ProjectDefinition; previousStorageKey?: string;
};

// El repaso usa la plantilla y no escribe sobre el borrador de la ruta.
export function usePracticeDraft(props: PracticeDraft) {
  const { project, userId, review, variantId } = props;
  const storageKey = `itera:draft:${userId ?? "guest"}:${variantId}`;
  const transferKey = `itera:transfer:${variantId}`;
  const signedIn = !!userId && !review;
  const initialCode = review ? props.starter : props.initialCode;
  const projectTemplate = project?.files ?? [];
  const initialFiles = review ? projectTemplate : props.initialFiles ?? projectTemplate;
  const recovery = useDraftRecovery(review ? "" : project ? `${storageKey}:legacy` : storageKey,
    { code: initialCode, revision: props.revision }, signedIn, transferKey);
  const projectRecovery = useProjectDraftRecovery(review ? "" : project ? storageKey : `${storageKey}:files-v2`,
    { files: initialFiles, revision: props.revision }, projectTemplate, signedIn, `${transferKey}:files-v2`, project?.entrypoint);
  const pending = recovery.pending || projectRecovery.pending;
  const [projectFiles, setProjectFiles] = useState(projectRecovery.initialFiles);
  const projectFilesRef = useRef(projectFiles);
  const [activeFile, setActiveFile] = useState(project?.entrypoint ?? "");
  const [code, setCode] = useState(() => project ? projectFiles.find(file => file.path === project.entrypoint)?.content ?? "" : recovery.initialCode);
  const codeRef = useRef(code);
  const revision = useRef(props.revision);
  const [displayRevision, setDisplayRevision] = useState(props.revision);
  const lastSaved = useRef(initialCode);
  const lastSavedFiles = useRef(cloneProjectFiles(initialFiles));
  const saving = useRef(false);
  const conflict = useRef(false);
  const retryDelay = useRef(900);
  const [saveTick, setSaveTick] = useState(0);
  const [draftState, setSaveState] = useState(() => {
    if (pending) return "Pendiente de recuperar";
    if (!userId) return "En este navegador";
    return (project ? sameProjectFiles(projectFiles, initialFiles) : code === initialCode) ? "Guardado" : "Pendiente de sincronizar";
  });
  const [saveError, setSaveError] = useState("");
  const [syncError, setSyncError] = useState("");

  function preserveGuestCode() {
    if (userId) return;
    if (project) projectRecovery.preserveGuest(projectFilesRef.current);
    else { try { sessionStorage.setItem(transferKey, codeRef.current); } catch {} }
  }

  function updateCode(value: string) {
    if (pending) return;
    if (project) {
      const bytes = new TextEncoder().encode(value).byteLength;
      const otherBytes = projectFilesRef.current.filter(file => file.path !== activeFile).reduce((total, file) => total + new TextEncoder().encode(file.content).byteLength, 0);
      if (bytes > projectLimits.fileBytes || otherBytes + bytes > projectLimits.totalBytes) { setSaveError("El proyecto admite hasta 64 KiB por archivo y 256 KiB en total."); return; }
      const next = projectFilesRef.current.map(file => file.path === activeFile ? { ...file, content: value } : file);
      projectFilesRef.current = next; setProjectFiles(next); projectRecovery.setFiles(next);
      projectRecovery.persist(next, revision.current, lastSavedFiles.current);
    } else if (value.length > 30000) { setSaveError("El editor admite hasta 30 000 caracteres."); return; }
    codeRef.current = value; setCode(value);
    if (!project) recovery.persist(value, revision.current, lastSaved.current);
    if (signedIn && !conflict.current) setSaveState("Pendiente de sincronizar");
  }

  function selectProjectFile(path: string) {
    const next = projectFilesRef.current.find(file => file.path === path);
    if (!next) return;
    setActiveFile(path); codeRef.current = next.content; setCode(next.content);
  }

  function recoverCode(copy: DraftCopy) {
    recovery.resolve(copy, { code: codeRef.current, revision: revision.current }, lastSaved.current);
    codeRef.current = copy.code; setCode(copy.code);
    setSaveState(userId ? copy.code === lastSaved.current ? "Guardado" : "Pendiente de sincronizar" : "En este navegador");
  }

  function recoverProject(copy: ProjectDraftCopy) {
    projectRecovery.resolve(copy, projectFilesRef.current, revision.current, lastSavedFiles.current);
    projectFilesRef.current = cloneProjectFiles(copy.files); setProjectFiles(projectFilesRef.current);
    const selected = projectEditorSelection(copy.files, activeFile);
    setActiveFile(selected.path); codeRef.current = selected.content; setCode(selected.content);
    setSaveState(userId ? sameProjectFiles(copy.files, lastSavedFiles.current) ? "Guardado" : "Pendiente de sincronizar" : "En este navegador");
  }

  function resetTemplate() {
    if (pending) return;
    if (project) recoverProject({ files: cloneProjectFiles(project.files), revision: revision.current, source: "local" });
    else updateCode(props.starter);
  }

  function offerPreviousProject() {
    if (!props.previousFiles || !project || projectRecovery.pending) return;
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
    const changed = project ? !sameProjectFiles(projectFiles, lastSavedFiles.current) : code !== lastSaved.current;
    if (!signedIn || pending || conflict.current || !changed) return;
    const timer = setTimeout(async () => {
      if (saving.current) return;
      saving.current = true; setSaveState("Guardando…");
      try {
        const submittedFiles = project ? cloneProjectFiles(projectFiles) : undefined;
        const saved = await saveDraft({ variantId, ...(submittedFiles ? { files: submittedFiles } : { code }), revision: revision.current }, userId);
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
  }, [code, projectFiles, saveTick, signedIn, userId, variantId, project, pending]);

  function snapshot() {
    return project ? { code: "", files: projectFilesRef.current } : { code: codeRef.current };
  }
  return {
    code, updateCode, projectFiles, activeFile, selectProjectFile, displayRevision, pending,
    recovery, projectRecovery, recoverCode, recoverProject, preserveGuestCode, snapshot,
    resetTemplate, offerPreviousProject, saveState: review ? "Repaso temporal" : draftState,
    saveNotice: [saveError, syncError, recovery.error, projectRecovery.error].filter(Boolean).join(" "),
  };
}
