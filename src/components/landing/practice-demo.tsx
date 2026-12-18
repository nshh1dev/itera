"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, Check, Code2, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "motion/react";
import { motionTokens } from "@/components/arc/motion-tokens";
import { useReducedMotion } from "@/components/arc/use-reduced-motion";

// Solo se calculan entradas numéricas con esta función fija; nunca se evalúa código del visitante.
function solve(data: { a: number; b: number }) {
  return data.a + data.b;
}

export function PracticeDemo() {
  const reduced = useReducedMotion();
  const [a, setA] = useState("3");
  const [b, setB] = useState("5");
  const [result, setResult] = useState<number | null>(null);
  const [guess, setGuess] = useState("");
  const [invalid, setInvalid] = useState<"inputs" | "guess" | null>(null);
  const validNumber = (text: string) => !!text.trim() && Number.isInteger(Number(text)) && Math.abs(Number(text)) <= 1_000_000;
  const [attempt, setAttempt] = useState(0);

  function calculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const first = Number(a);
    const second = Number(b);
    if (!validNumber(a) || !validNumber(b)) {
      setResult(null);
      setInvalid("inputs");
      return;
    }
    if (guess.trim() && !Number.isSafeInteger(Number(guess))) {
      setInvalid("guess");
      return;
    }
    setInvalid(null);
    setResult(solve({ a: first, b: second }));
    setAttempt(value => value + 1);
  }

  return <section className="landing-demo" aria-labelledby="demo-title">
    <div className="landing-demo-toolbar"><span className="flex items-center gap-2"><Code2 className="size-4" aria-hidden="true" /> Prueba la idea</span><span className="text-muted-foreground">Python · código fijo</span></div>
    <div className="landing-demo-problem">
      <h2 id="demo-title" tabIndex={-1}>Dos números, una suma.</h2>
      <p>Elige dos números. ¿Qué devolverá la última línea?</p>
    </div>
    <div className="landing-demo-workbench">
    <div className="landing-demo-editor">
      <div className="landing-file-label"><span>Código</span><span>solucion.py · Solo lectura</span></div>
      <figure aria-labelledby="demo-code-label">
        <figcaption id="demo-code-label" className="sr-only">Código de la solución en Python</figcaption>
        <pre className="landing-code"><code>
          <span className="landing-code-line"><span className="landing-line-number" aria-hidden="true">1</span><span><span className="text-primary-text">def</span> solve(data):</span>{"\n"}</span>
          <span className="landing-code-line"><span className="landing-line-number" aria-hidden="true">2</span><span className="text-muted-foreground">{"    # Una idea: sumar ambos valores."}</span>{"\n"}</span>
          <span className="landing-code-line landing-code-active"><span className="landing-line-number" aria-hidden="true">3</span><span>{"    "}<span className="text-primary-text">return</span>{" data[\"a\"] + data[\"b\"]"}</span></span>
        </code></pre>
      </figure>
      <div className="landing-demo-trace" aria-hidden="true">
        {attempt > 0 && result !== null && <p key={attempt}><span>La misma idea, con tus números</span><code>{Number(a)} + {Number(b) < 0 ? `(${Number(b)})` : Number(b)} → {result}</code></p>}
      </div>
    </div>
    <form onSubmit={calculate} className="landing-demo-console" noValidate>
      <fieldset>
        <legend>Entrada · Cambia los números</legend>
        <div className="landing-demo-inputs">
          <label htmlFor="demo-a"><span>a</span><input id="demo-a" name="a" type="number" step="1" min="-1000000" max="1000000" required value={a} aria-describedby="demo-help demo-error" aria-invalid={invalid === "inputs" && !validNumber(a)} onChange={event => { setA(event.target.value); setResult(null); setInvalid(null); }} /></label>
          <span className="text-muted-foreground" aria-hidden="true">+</span>
          <label htmlFor="demo-b"><span>b</span><input id="demo-b" name="b" type="number" step="1" min="-1000000" max="1000000" required value={b} aria-describedby="demo-help demo-error" aria-invalid={invalid === "inputs" && !validNumber(b)} onChange={event => { setB(event.target.value); setResult(null); setInvalid(null); }} /></label>
          <label className="demo-guess"><span>Mi predicción</span><input type="text" inputMode="text" placeholder="Opcional" aria-describedby="demo-error" aria-invalid={invalid === "guess"} maxLength={12} value={guess} onChange={e => { setGuess(e.target.value); setResult(null); setInvalid(null); }} /></label>
          <Button variant="outline" type="submit"><Play aria-hidden="true" data-icon="inline-start" />Probar</Button>
        </div>
      </fieldset>
      <div id="demo-error" role="alert" className="text-xs text-destructive">{invalid === "inputs" ? "Introduce dos enteros entre −1.000.000 y 1.000.000." : invalid === "guess" ? "Usa un entero para tu predicción." : ""}</div>
      <div className="landing-demo-result" role="status" aria-live="polite" aria-atomic="true">
        <div className="flex items-center gap-3"><ArrowRight className="size-4 text-muted-foreground" aria-hidden="true" /><span>Resultado</span><motion.output key={`${attempt}:${result}`} initial={reduced ? false : { opacity: .5, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : motionTokens.duration.standard, ease: motionTokens.ease.enter }} htmlFor="demo-a demo-b">{result ?? "—"}</motion.output></div>
        <span className="text-muted-foreground">{result === null ? "Haz la prueba" : !guess.trim() ? <><Check className="size-3.5" aria-hidden="true" /> Suma calculada</> :
          Number(guess) === result ? "¡Acertaste! ¿Y si cambias el signo de b?" : `Predijiste ${guess}. Suma ${b} al valor inicial ${a}.`}</span>
      </div>
      <p id="demo-help" className="sr-only">La demo calcula una suma fija. Elige una ruta para escribir tu propio código.</p>
    </form>
    </div>
  </section>;
}
