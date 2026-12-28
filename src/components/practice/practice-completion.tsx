import { ArrowRight, CodeXml, Trophy } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { ExecutionResult } from "@/lib/types";
import { useExecution } from "./use-execution";

export type Continuation = { href: string; label: string };
export type PracticeProgress = { count: number; moduleComplete: boolean };

export function usePracticeExecution({ solved, ...options }: {
  key: string; variantId: string; userId: string | undefined; solved: boolean; initialResult?: ExecutionResult | null;
}) {
  return useCompletion(useExecution(options), solved);
}

export function useCompletion(execution: ReturnType<typeof useExecution>, solved: boolean, firstPass = true) {
  const [celebrate, setCelebrate] = useState(false);
  const passed = !execution.busy && !execution.error && execution.result?.mode === "submit" && execution.result.status === "PASSED";

  // Solo un envío iniciado aquí puede abrir la ventana. En una recarga o al
  // recuperar el intento de otra pestaña se mantiene el resultado en línea.
  function start(...args: Parameters<typeof execution.start>) {
    const started = execution.start(...args);
    setCelebrate(started && args[1] === "submit" && !solved && !passed);
  }

  useEffect(() => {
    if (!celebrate || !execution.busy) return;
    // Si ya volvió al código o a las ayudas, respetar la nueva tarea y su foco.
    const cancel = () => setCelebrate(false);
    document.addEventListener("keydown", cancel, true);
    document.addEventListener("pointerdown", cancel, true);
    // Esperar a que React lea el nuevo valor del editor controlado. Actualizar
    // el estado en captura puede reponer el valor anterior antes de onChange.
    document.addEventListener("input", cancel);
    return () => {
      document.removeEventListener("keydown", cancel, true);
      document.removeEventListener("pointerdown", cancel, true);
      document.removeEventListener("input", cancel);
    };
  }, [celebrate, execution.busy]);

  return { ...execution, start, passed, celebrating: passed && celebrate && firstPass, dismiss: () => setCelebrate(false) };
}

export function Celebration({ open, dismiss, returnToCode, next, progress, total, inPath, skill, children }: {
  open: boolean; dismiss: () => void; returnToCode: () => void; next: Continuation;
  progress: PracticeProgress; total: number; inPath: boolean; skill: string; children?: React.ReactNode;
}) {
  const action = useRef<HTMLAnchorElement>(null);
  const leaving = useRef(false);
  const milestone = inPath && progress.count === total ? "¡Ruta completada!" : progress.moduleComplete ? "¡Módulo completado!" : "¡Lo lograste!";
  return <Dialog open={open} onOpenChange={value => { if (!value) dismiss(); }}>
    <DialogContent className="practice-celebration text-center wrap-anywhere"
      onOpenAutoFocus={event => { event.preventDefault(); action.current?.focus({ preventScroll: true }); }}
      onCloseAutoFocus={event => { event.preventDefault(); if (!leaving.current) returnToCode(); }}>
      <div className="mx-auto mb-4 grid size-16 place-items-center rounded-full bg-selection text-primary-text">
        <Trophy aria-hidden="true" className="size-8" />
      </div>
      <DialogTitle className="text-3xl tracking-tight">{milestone}</DialogTitle>
      <DialogDescription className="mt-3 text-base leading-6 text-tonal-foreground">
        <span className="block text-sm font-bold text-primary-text">Habilidad practicada</span>
        {skill}
      </DialogDescription>
      <p className="mt-5 text-sm font-bold tabular-nums">{progress.count} de {total} ejercicios {inPath ? "de esta ruta" : "del catálogo"}</p>
      <div className="mt-2 mb-6 h-2 overflow-hidden rounded-full bg-surface-secondary" aria-hidden="true">
        <div className="h-full rounded-full bg-primary" style={{ width: `${progress.count / total * 100}%` }} />
      </div>
      <Button asChild size="lg" className="w-full text-base font-bold">
        <Link ref={action} href={next.href} onNavigate={() => { leaving.current = true; }}>
          {next.label}<ArrowRight aria-hidden="true" />
        </Link>
      </Button>
      <DialogClose asChild>
        <Button variant="ghost" className="mt-2 w-full"><CodeXml aria-hidden="true" />Revisar mi código</Button>
      </DialogClose>
      {children}
    </DialogContent>
  </Dialog>;
}
