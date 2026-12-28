"use client";
import { useEffect, useState } from "react";
import { practiceConcepts, practiceReasoning, recordHint, rememberPractice, revealSolution } from "@/server/practice/actions";
import { AppShell } from "@/components/app-shell";
import { ExerciseFavorite } from "@/components/progress/exercise-favorite";
import { DraftRecovery } from "./draft-recovery";
import { ProjectDraftRecovery } from "./project-draft-recovery";
import { usePracticeDraft } from "./use-practice-draft";
import { usePracticeExecution } from "./practice-completion";
import { WorkspaceFrame, WorkspaceReady, type WorkspaceProps } from "./workspace-view";

export function Workspace(props: WorkspaceProps) {
  const favorite = props.userId && <ExerciseFavorite userId={props.userId} exerciseId={props.exerciseId}
    language={props.language} title={props.title} favorite={props.favorite} />;
  return <WorkspaceFrame exercise={props} shell={AppShell} favorite={favorite}>
    <AccountWorkspace key={`${props.userId ?? "guest"}:${props.variantId}:${props.review}`} exercise={props} favorite={favorite} />
  </WorkspaceFrame>;
}

function AccountWorkspace({ exercise: props, favorite }: { exercise: WorkspaceProps; favorite: React.ReactNode }) {
  const draft = usePracticeDraft(props);
  const { code, projectFiles, displayRevision, recovery, projectRecovery } = draft;
  const [contextError, setContextError] = useState("");
  // El repaso y el ejercicio comparten el seguimiento del intento. Sus borradores son independientes.
  const executionKey = `itera:execution:${props.userId ?? "guest"}:${props.variantId}`;
  const execution = usePracticeExecution({ key: executionKey, variantId: props.variantId, userId: props.userId, solved: props.solved });
  useEffect(() => {
    if (props.userId && !props.review) void rememberPractice({ expectedUserId: props.userId, variantId: props.variantId, language: props.language, pathSlug: props.pathSlug })
      .catch(() => setContextError("No se pudo guardar dónde continuar. Tu código se conserva por separado."));
  }, [props.userId, props.variantId, props.language, props.pathSlug, props.review]);

  const { userId, variantId } = props;
  return <WorkspaceReady exercise={props} shell={AppShell} favorite={favorite}
    draft={draft} execution={execution} contextError={contextError}
    saveHint={userId ? index => recordHint(variantId, index, userId) : undefined}
    loadConcepts={props.guide ? () => practiceConcepts(variantId) : undefined}
    loadReasoning={() => practiceReasoning(variantId)}
    solution={alternative => revealSolution(variantId, userId, alternative ? "alternative" : "reference")}
    recovery={props.project
      ? <ProjectDraftRecovery pending={projectRecovery.pending} copies={projectRecovery.copies} current={{ files: projectFiles, revision: displayRevision, source: "local" }} unknownRaw={projectRecovery.unknownRaw} onChoose={draft.recoverProject} />
      : <DraftRecovery pending={recovery.pending} copies={recovery.copies} current={{ code, revision: displayRevision, source: "local" }} onChoose={draft.recoverCode} />} />;
}
