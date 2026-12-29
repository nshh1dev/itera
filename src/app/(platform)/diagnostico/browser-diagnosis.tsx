"use client";

import Link from "next/link";
import { useState } from "react";
import { useBrowserRoute } from "@/components/learning/use-browser-route";
import { Statement } from "@/components/practice/statement";
import { Button } from "@/components/ui/button";
import { diagnosticRef, matchesAnswer, suggestedPath, type Question } from "@/lib/browser-diagnosis";
import { storageMessage } from "@/lib/browser-notebook";
import { notifyReaders, withStorage } from "@/lib/browser-storage";
import { activityKey } from "@/lib/browser-work";
import { levelNames, type Level } from "@/lib/types";

type Path = { slug: string; title: string; level: Level; questions: Question[] };

function Prompt({ item, index, saved, submit }: {
  item: Question; index: number; saved?: string; submit: (answer: string) => Promise<void>;
}) {
  const [answer, setAnswer] = useState(saved ?? "");
  const checked = saved === answer;
  const program = item.runtime === "PROGRAM";
  return <section className="space-y-3 border-b py-6">
    <p className="text-sm font-bold text-primary-text">{index === 2 ? "Contraste opcional" : `Reto ${index + 1}`}</p>
    <h2 className="section-title">{item.title}</h2>
    <Statement id={item.slug} text={item.statement} inlineCode editorialHeadings />
    <p>Plantilla que hay que corregir:</p>
    <pre className="code-block">{item.starter}</pre>
    {item.input !== "" && <><p>Entrada</p><pre className="code-block">{program ? String(item.input) : JSON.stringify(item.input, null, 2)}</pre></>}
    <label className="block font-bold">¿Qué resultado debería dar la solución correcta?
      <span className="block font-normal">{program ? "Escribe la salida, una línea por mensaje." : typeof item.expected === "string" ? "Escribe el texto sin comillas." : "Usa un número o una lista entre corchetes."}</span>
      <textarea className="field mt-2 min-h-20 font-mono font-normal" maxLength={2000} value={answer} onChange={event => setAnswer(event.target.value)} />
    </label>
    <Button disabled={!answer.trim() || checked} onClick={() => submit(answer)}>Comprobar respuesta</Button>
    <p role="status">{checked && (matchesAnswer(item, answer) ? "Coincide con el ejemplo." : "Todavía hay una diferencia. Repasa la consigna e inténtalo de nuevo.")}</p>
  </section>;
}

export function BrowserDiagnosis({ paths }: { paths: Path[] }) {
  const { data } = useBrowserRoute();
  const [error, setError] = useState("");
  const answers = new Map(data?.entries.filter(entry => entry.kind === "diagnosis").map(entry => [activityKey(entry.ref), entry.answer]));
  const declared = answers.get(activityKey(diagnosticRef("INITIATION")));
  const path = paths.find(item => item.level === declared) ?? paths[0];
  const checked = path.questions.map(item => answers.get(activityKey(diagnosticRef(path.level, item))));
  const suggestion = suggestedPath(path.level, path.questions.map((item, i) => {
    const answer = checked[i];
    return answer === undefined ? undefined : matchesAnswer(item, answer);
  }));
  const suggested = paths.find(item => item.level === suggestion);
  async function record(answer: string, item?: Question) {
    try {
      await withStorage(db => db.record({ kind: "diagnosis", ref: diagnosticRef(path.level, item), answer }));
      setError("");
      notifyReaders();
    } catch (error) { setError(storageMessage(error)); }
  }
  return <div className="page-container max-w-3xl wrap-anywhere">
    <Link prefetch={false} href="/rutas" className="text-link">Ir directamente a Rutas</Link>
    <h1 className="page-title">Diagnóstico opcional</h1>
    <p className="my-4">Elige un punto de partida. Lee dos retos y anticipa el resultado pedido, sin ejecutar código.
      Al comprobar se guarda tu respuesta en este navegador. Puedes corregirla. El diagnóstico no suma aciertos ni fallos.</p>
    <label className="block font-bold">Nivel de partida
      <select className="field mt-1" value={path.level} disabled={!data} onChange={event => record(event.target.value)}>
        {paths.map(item => <option key={item.slug} value={item.level}>{levelNames[item.level]} · {item.title}</option>)}
      </select>
    </label>
    {(error || data === null) && <p role="alert">{error || "No se pudo abrir el cuaderno en este navegador."}</p>}
    {data && path.questions.map((item, i) => <div key={item.slug}>
      {i === 2 && suggested && <aside className="my-6 space-y-3" role="status">
        <h2 className="section-title">Ruta sugerida: {suggested.title}</h2>
        <p>{suggested === path ? "Practica en tu nivel de partida." : "Te proponemos repasar primero las bases del nivel anterior."} Puedes elegir otra ruta. El contraste no cambia la sugerencia.</p>
        <Link prefetch={false} className="text-link" href={"/rutas/" + suggested.slug}>Abrir la ruta sugerida</Link>
      </aside>}
      <Prompt item={item} index={i} saved={checked[i]} submit={answer => record(answer, item)} />
    </div>)}
  </div>;
}
