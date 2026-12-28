import { Compass, Footprints, GitFork } from "lucide-react";
import { useState, type ReactNode } from "react";
import type { StudyGuide } from "../../../content/python/learning-guides";
import type { resolveConcepts } from "../../../prisma/python-material";
import { Disclosure } from "@/components/arc/disclosure";
import { Button } from "@/components/ui/button";
import { inlineText } from "./statement";

export type LoadConcepts = () => Promise<ReturnType<typeof resolveConcepts>>;

// Abrir una ayuda no ejecuta código ni solicita la solución. Guardar el resultado
// solo mientras esté montado este ejercicio de esta cuenta.
function OnDemand<T>({ title, load, children }: {
  title: ReactNode; load: () => Promise<T | null>; children: (result: T) => ReactNode;
}) {
  const [result, setResult] = useState<T | null>(null);
  const [status, setStatus] = useState<"idle" | "busy" | "error">("idle");
  async function request() {
    if (result !== null || status === "busy") return;
    setStatus("busy");
    try {
      const next = await load();
      setResult(next);
      setStatus(next === null ? "error" : "idle");
    } catch { setStatus("error"); }
  }
  return <Disclosure defer triggerClassName="help-row" title={title} onOpenChange={open => { if (open) void request(); }}>
    <div className="py-3 text-left leading-7 wrap-anywhere">
      {status === "busy" && <p role="status">Cargando la ayuda…</p>}
      {status === "error" && <><p role="alert">No se pudo cargar la ayuda de este reto.</p>
        <Button size="sm" variant="outline" onClick={() => void request()}>Reintentar</Button></>}
      {result !== null && children(result)}
    </div>
  </Disclosure>;
}

function exampleValue(value: unknown) {
  return typeof value === "string" ? value : JSON.stringify(value);
}

export function Concepts({ load, none, children }: { load: LoadConcepts; none?: boolean; children?: ReactNode }) {
  const title = <><Compass aria-hidden="true" />¿Qué necesito saber?</>;
  if (none) return <Disclosure triggerClassName="help-row" title={title}>
    <p className="py-3 leading-7">No necesitas conocimientos previos. Puedes empezar aquí.</p>
  </Disclosure>;
  return <OnDemand title={title} load={async () => {
    const concepts = await load();
    return concepts.length ? concepts : null;
  }}>{concepts => <>
    {concepts.map(({ slug, label, caption, explanation, example }) => <details key={slug} className="border-b border-border-soft py-1" onKeyDown={event => {
      if (event.key !== "Escape" || !event.currentTarget.open) return;
      event.preventDefault();
      event.currentTarget.open = false;
      event.currentTarget.querySelector("summary")?.focus();
    }}>
      <summary className="min-h-11 cursor-pointer py-2 font-bold text-primary-text">{label}</summary>
      <p className="whitespace-pre-line">{inlineText(explanation, true)}</p>
      <div className="my-3 border-l-2 border-primary pl-3 text-sm">
        <p className="font-bold">Ejemplo del ejercicio previo</p>
        <p>{caption}</p>
        {example.input !== "" && <p>Entrada: <code className="whitespace-pre-wrap">{exampleValue(example.input)}</code></p>}
        <p>Resultado: <code className="whitespace-pre-wrap">{exampleValue(example.expected)}</code></p>
      </div>
    </details>)}
    {children}
  </>}</OnDemand>;
}

export function Reasoning({ guide, load, children }: {
  guide: StudyGuide; load: () => Promise<string | null>; children?: ReactNode;
}) {
  const { steps, trace, comparison } = guide;
  const title = <><Footprints aria-hidden="true" />¿Cómo se razona?</>;
  return <div className="text-left leading-7 wrap-anywhere">
    {steps ? <Disclosure defer triggerClassName="help-row" title={title}>
      {trace && <figure className="my-4">
        <figcaption className="text-sm font-bold">{trace.title}</figcaption>
        <dl className="mt-2 flex flex-wrap gap-1 text-center">
          {trace.points.map(([label, value]) => <div key={label} className="min-w-fit flex-1">
            <dt className="px-1 text-xs text-muted-foreground">{label}</dt>
            <dd className="mt-1 rounded-md bg-selection py-1 font-mono font-bold text-primary-text">{value}</dd>
          </div>)}
        </dl>
      </figure>}
      <ol className="my-4 ml-3 border-l border-border">
        {steps.map(([label, explanation], index) => <li className="relative pb-3 pl-6 last:pb-0" key={`${index}:${label}`}>
          <span aria-hidden="true" className="absolute top-0 -left-3 grid size-6 place-items-center rounded-full bg-selection text-sm font-bold text-primary-text">{index + 1}</span>
          <strong>{label}</strong><p>{explanation}</p>
        </li>)}
      </ol>
    </Disclosure> : <OnDemand title={title} load={load}>{text => <p>{inlineText(text, true)}</p>}</OnDemand>}
    {comparison && <Disclosure defer triggerClassName="help-row" title={<><GitFork aria-hidden="true" />Otra forma de resolverlo</>}>
      <dl className="space-y-3 py-4">
        {[["Primer enfoque", comparison.first], ["Otra estrategia", comparison.second], ["¿Cuándo conviene cada una?", comparison.tradeoff]].map(([label, text]) =>
          <div key={label}><dt className="font-bold text-primary-text">{label}</dt><dd>{text}</dd></div>)}
      </dl>
      {children}
    </Disclosure>}
  </div>;
}
