export type Call = { kind: "lookup" | "execute"; start: number; end: number };

// El POST y la primera ejecución pueden solaparse. No sumarlos ni llamar
// «cola» al tiempo de validación, reserva y preparación de la evaluación.
export function executionTimes(calls: Call[], start: number, accepted: number, end: number) {
  if (!(start <= accepted && accepted <= end)) throw new Error("Marcas de admisión incoherentes.");
  const first = calls.find(call => call.kind === "execute");
  if (!first || !calls.some(call => call.kind === "lookup")) throw new Error("Faltan marcas de Piston.");
  let previous = start;
  let lookupMs = 0;
  let executeMs = 0;
  for (const call of calls) {
    if (!(previous <= call.start && call.start <= call.end && call.end <= end)) {
      throw new Error("Llamadas solapadas o fuera de la evaluación.");
    }
    if (call.kind === "lookup") lookupMs += call.end - call.start;
    else executeMs += call.end - call.start;
    previous = call.end;
  }
  return { postMs: accepted - start, firstExecuteMs: first.start - start, lookupMs, executeMs, verdictMs: end - start };
}
