"use client";
import { useState } from "react";
import { BookOpen, Footprints, FlaskConical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Disclosure } from "@/components/arc/disclosure";
import { traces } from "@/lib/trace-examples";
import { practiceCase, type PracticeCase } from "@/lib/practice-case";
import type { RuntimeMode } from "@/lib/types";
import type { PublicExample } from "@/lib/public-examples";

const glossary = [
  ["Variable", "Nombre que permite consultar un valor. En puntos = 4, puntos es el nombre."],
  ["Tipo", "Indica cómo se comporta un dato. 3 es un entero y '3' es texto."],
  ["Condición", "Expresión que se interpreta como verdadera o falsa. Por ejemplo, edad >= 18."],
  ["Bucle", "Bloque que se repite. for recorre elementos y while evalúa una condición antes de cada vuelta."],
  ["Índice", "Posición de un elemento en una secuencia. El primero está en la posición 0."],
  ["Lista", "Secuencia modificable de valores. append añade uno al final."],
  ["Diccionario", "Relaciona claves y valores. ficha['edad'] consulta una clave."],
  ["Función", "Bloque reutilizable definido con def. return entrega un resultado a quien lo llama."],
  ["Parámetro", "Nombre que recibe un valor al llamar a una función. En solve(data) el parámetro es data."],
  ["Iterador", "Recorrido que recuerda su posición. next consume el siguiente elemento disponible."],
  ["Recursión", "Una función se llama a sí misma con un problema más pequeño hasta alcanzar un caso base."],
  ["Grafo", "Conjunto de nodos conectados por aristas. Una arista puede indicar una dirección o un coste."],
];

export function StudyTools({ advanced }: { advanced: boolean }) {
  return <>
    <Disclosure defer triggerClassName="help-row" title={<><Footprints aria-hidden="true" />Python paso a paso</>}>
      <TraceExample advanced={advanced} />
    </Disclosure>
    <Disclosure defer triggerClassName="help-row" title={<><BookOpen aria-hidden="true" />Glosario de Python</>}>
      <Glossary />
    </Disclosure>
  </>;
}

function TraceExample({ advanced }: { advanced: boolean }) {
  const [example, setExample] = useState(advanced ? 2 : 0);
  const [position, setPosition] = useState(0);
  const { lines, steps } = traces[example];
  const frame = steps[position];
  return <>
    <label className="field-label">Ejemplo preparado
      <select className="field mt-1" value={example} onChange={e => { setPosition(0); setExample(Number(e.target.value)); }}>
        {traces.map((trace, index) => <option key={trace.title} value={index}>{trace.title}</option>)}
      </select>
    </label>
    <pre className="code-block my-3 overflow-auto" tabIndex={0}>{lines.map((line, index) =>
      <span key={index} className={frame.line === index + 1 ? "block bg-selection font-bold" : "block"}>{frame.line === index + 1 ? "→" : " "} {index + 1}  {line}</span>)}</pre>
    <div aria-live="polite" aria-atomic="true" className="text-sm leading-6">
      <p>Paso {position + 1} de {steps.length} · Línea {frame.line}</p>
      <code className="font-bold text-primary-text">{frame.state}</code><p>{frame.note}</p>
    </div>
    <div className="my-3 flex flex-wrap gap-2">
      <Button size="sm" variant="outline" disabled={!position} onClick={() => setPosition(position - 1)}>Anterior</Button>
      <Button size="sm" onClick={() => setPosition((position + 1) % steps.length)}>{position + 1 === steps.length ? "Reiniciar" : "Siguiente paso"}</Button>
    </div>
  </>;
}

function Glossary() {
  const [query, setQuery] = useState("");
  const normalize = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
  const term = normalize(query);
  const matches = glossary.filter(pair => normalize(pair.join(" ")).includes(term));
  return <>
    <input type="search" className="field" aria-label="Buscar en el glosario" placeholder="Busca una palabra o instrucción" value={query} onChange={e => setQuery(e.target.value)} />
    <dl className="max-h-64 overflow-auto py-2 text-sm leading-6" tabIndex={0}>{matches.map(([term, meaning]) =>
      <div key={term} className="py-1"><dt className="font-bold">{term}</dt><dd>{meaning}</dd></div>)}</dl>
    {!matches.length && <p role="status">Prueba con otra palabra.</p>}
  </>;
}

export function PersonalCase({ example, mode, disabled, run }: {
  example?: PublicExample; mode: RuntimeMode; disabled: boolean; run: (data: PracticeCase) => void;
}) {
  const [input, setInput] = useState(example ? mode === "PROGRAM" ? String(example.input) : JSON.stringify(example.input) : "");
  const [expected, setExpected] = useState("");
  const [error, setError] = useState(false);
  return <Disclosure defer triggerClassName="help-row" title={<><FlaskConical aria-hidden="true" />Probar mis datos</>}>
    <form className="grid gap-3 pb-4 text-sm" onSubmit={event => {
      event.preventDefault();
      const data = practiceCase(input, expected, mode);
      setError(!data);
      if (data && !disabled) run(data);
    }}>
      <p>{mode === "PROGRAM" ? "Escribe la entrada y la salida como texto. Respeta los saltos de línea." : 'Usa JSON. Escribe los textos entre comillas dobles, por ejemplo "hola".'} Se ejecutará tu código sin conceder progreso.</p>
      <label>Entrada<textarea className="field mt-1 font-mono" rows={2} maxLength={8192} value={input} onChange={e => setInput(e.target.value)} /></label>
      <label>Mi predicción<textarea className="field mt-1 font-mono" rows={2} maxLength={8192} value={expected} onChange={e => setExpected(e.target.value)} /></label>
      {error && <p role="alert">Revisa el formato y usa datos sencillos de hasta 8192 caracteres en total.</p>}
      <Button type="submit" disabled={disabled} variant="outline">Probar mi caso</Button>
    </form>
  </Disclosure>;
}
