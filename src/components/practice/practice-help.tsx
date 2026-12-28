import { ArrowRight, CircleAlert, FileCode2, Lightbulb, Plus } from "lucide-react";
import { useCallback, useState } from "react";
import { uniqueHelp } from "@/lib/learning-help";
import type { ProjectFile } from "@/lib/project";
import { recordHint } from "@/server/practice/actions";
import { Disclosure } from "@/components/arc/disclosure";
import { MotionReveal } from "@/components/motion-reveal";
import { Button } from "@/components/ui/button";
import { CopySolutionButton } from "./copy-solution-button";
import { ExerciseNotes } from "./exercise-notes";

type Props = {
  variantId: string; userId?: string; hints: string[]; commonErrors: string[]; onConsult: () => void;
  handleReturn: React.KeyboardEventHandler; returnToCode: () => void;
};

export function PracticeHelp({ variantId, userId, hints, commonErrors, handleReturn, returnToCode, onConsult }: Props) {
  const errors = uniqueHelp(commonErrors, hints);
  const [hintCount, setHintCount] = useState(0);
  const [hintError, setHintError] = useState("");
  // Al mostrar la última pista desaparece el botón que tenía el foco.
  const focusLastHint = useCallback((heading: HTMLHeadingElement | null) => heading?.focus(), []);
  function revealHint() {
    setHintCount(hintCount + 1);
    onConsult();
    if (userId) recordHint(variantId, hintCount, userId)
      .then(error => setHintError(error ?? ""))
      .catch(() => setHintError("No se pudo registrar el uso de la pista."));
  }
  return <>
    {(hints.length > 0 || errors.length > 0) && <section aria-label="Pistas" onKeyDown={handleReturn}>
      {hints.length > 0 && <Disclosure triggerClassName="help-row"
        title={<><Lightbulb aria-hidden="true" />{hintCount ? "Pistas" : "Mostrar una pista"}
          <span aria-hidden="true" className="ml-auto text-sm tabular-nums text-muted-foreground">{hintCount} / {hints.length}</span>
        </>}
        onOpenChange={open => { if (open && !hintCount) revealHint(); }}>
        <div className="help-hints">
          <div aria-live="polite">
            {hints.slice(0, hintCount).map((hint, index) => <MotionReveal key={index}>
              <h3 tabIndex={-1} ref={index > 0 && index === hints.length - 1 ? focusLastHint : undefined} className="text-sm font-bold text-primary-text">Pista {index + 1}</h3>
              <p className="mt-1 mb-3 leading-7">{hint}</p>
            </MotionReveal>)}
          </div>
          {hintError && <p role="alert" className="text-sm text-destructive">{hintError}</p>}
          <div className="flex flex-wrap items-center gap-2">
            {hintCount < hints.length && <Button variant="outline" size="sm" onClick={revealHint}><Plus />Mostrar otra pista</Button>}
            <Button variant="ghost" size="sm" className="hidden min-[1200px]:inline-flex" onClick={returnToCode} aria-controls="workspace-code" aria-keyshortcuts="Escape" title="Volver al código (Esc)">Volver al código<ArrowRight /></Button>
          </div>
        </div>
      </Disclosure>}
      {errors.length > 0 && <Disclosure triggerClassName="help-row" title={<><CircleAlert aria-hidden="true" />Revisar errores comunes</>}>
        <div className="help-errors"><ExerciseNotes complexity="" commonErrors={errors} /></div>
      </Disclosure>}
    </section>}
  </>;
}

type Material = { code?: string; files?: ProjectFile[]; explanation?: string; question?: string; error?: string };

export function Solution({ request, onConsult, alternative = false }: {
  request: () => Promise<Material | null>; onConsult: () => void; alternative?: boolean;
}) {
  const [solution, setSolution] = useState<Material | null>(null);
  const [busy, setBusy] = useState(false);
  async function load() {
    if (solution?.code || solution?.files || busy) return;
    setBusy(true);
    try {
      const material = await request();
      setSolution(material ?? { error: "Esta solución ya no está disponible. Recarga el reto." });
      if (material?.code || material?.files) onConsult();
    }
    catch { setSolution({ error: "No pudimos cargar la solución. Inténtalo de nuevo." }); }
    finally { setBusy(false); }
  }
  return <Disclosure triggerClassName="help-row" title={<><FileCode2 aria-hidden="true" />{alternative ? "Ver código alternativo" : "Ver solución explicada"}</>}
    onOpenChange={open => { if (open) void load(); }}>
    <div className="py-4 wrap-anywhere">
      {busy ? <p role="status" className="text-sm text-muted-foreground">Cargando la solución…</p>
        : solution?.error ? <>
          <p role="alert" className="text-sm text-destructive">{solution.error}</p>
          <Button className="mt-4" variant="secondary" onClick={() => void load()}>Reintentar</Button>
        </> : solution && <>
          <p className="mb-4 text-sm text-muted-foreground">Leerla no marca el ejercicio como resuelto.</p>
          {!alternative && <p className="whitespace-pre-line text-base leading-7">{solution.explanation}</p>}
          {(solution.files ?? [{ path: undefined, content: solution.code ?? "" }]).map(file =>
            <div key={file.path ?? "solution"} className="mt-4">
              {file.path && <h3 className="text-sm font-semibold">{file.path}</h3>}
              <pre className="code-block mt-2 max-h-80 bg-editor-background">{file.content}</pre>
              <CopySolutionButton code={file.content} filename={file.path} />
            </div>
          )}
          {solution.question && <p className="mt-3 font-bold">{solution.question}</p>}
        </>}
    </div>
  </Disclosure>;
}
