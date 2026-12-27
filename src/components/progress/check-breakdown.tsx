import { Progress } from "@/components/arc/progress";

export function CheckBreakdown({ passed, failed }: { passed: number; failed: number }) {
  if (!passed && !failed) return null;
  return <div className="my-2 max-w-sm text-sm tabular-nums">
    <div aria-hidden="true" className="mb-1 flex h-2 overflow-hidden rounded-full">
      <span className="bg-primary" style={{ flex: passed }} />
      <span className="bg-muted-foreground" style={{ flex: failed }} />
    </div>
    <p><strong className="text-primary-text">{passed} {passed === 1 ? "acierto" : "aciertos"}</strong>
      {" · "}{failed} {failed === 1 ? "fallo" : "fallos"}</p>
  </div>;
}

export function FailedCheck({ passed, total, tip }: { passed: number; total: number; tip?: string }) {
  return <div className="my-2 max-w-prose border-l-2 border-primary pl-3 text-sm">
    {total > 0 && <Progress label="Pruebas superadas" value={passed} max={total} className="mb-2" />}
    <p>{tip ?? (total > 0 && passed === total
      ? "La salida coincide. Revisa también la técnica que pide el enunciado."
      : "Prueba el ejemplo a mano. ¿En qué paso deja de coincidir el resultado con lo que esperabas?")}</p>
  </div>;
}
