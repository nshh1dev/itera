"use client";
import Link from "next/link";
import { Check, CircleX, Loader2, Terminal, LockKeyhole, Info, ChevronDown, ChevronUp, FileCode2, Undo2 } from "lucide-react";
import { memo, useId } from "react";
import type { ExecutionResult, Json, RuntimeMode } from "@/lib/types";
import type { ExecutionRequest } from "@/lib/execution-tracker";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { MotionRegion } from "@/components/motion-region";
import { Disclosure } from "@/components/arc/disclosure";
import { executionFeedback, executionSummary, visibleDifference } from "@/lib/execution-feedback";

function SentCode({ request, changed }: { request: ExecutionRequest; changed: boolean }) {
  return <div className="flex items-center gap-2 max-sm:order-last max-sm:w-full">
    <Dialog>
      <DialogTrigger asChild>
        <button type="button" className="flex min-h-9 items-center gap-1 underline-offset-4 hover:underline max-sm:min-h-11">
          <FileCode2 className="size-3.5" aria-hidden="true" />{request.prediction !== undefined ? "Ver predicción" : "Ver código enviado"}
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl">
        <DialogTitle className="pr-8 text-lg font-bold">{request.prediction !== undefined ? "Tu predicción" : "Código enviado"}</DialogTitle>
        <DialogDescription className="mt-1 text-sm text-muted-foreground">
          {changed ? "Esta copia es distinta de lo que tienes ahora en el editor." : "Esta copia coincide con el editor."}
        </DialogDescription>
        {request.files ? request.files.map(file => <div key={file.path} className="mt-4">
          <h3 className="break-all font-mono text-xs">{file.path}{file.readOnly && " · Solo lectura"}</h3>
          <pre className="mt-2 whitespace-pre-wrap break-all font-mono text-sm">{file.content}</pre>
        </div>) : <pre className="mt-4 whitespace-pre-wrap break-all font-mono text-sm">{request.prediction ?? request.code}</pre>}
      </DialogContent>
    </Dialog>
    <span role="status" className={changed ? "font-bold text-primary-text" : "text-muted-foreground"}>
      {changed ? "El editor tiene cambios" : "Coincide con el editor"}
    </span>
  </div>;
}

type ResultsProps = {
  preview?: "single" | "project" | "counterexample" | "prediction";
  result: ExecutionResult | null; request?: ExecutionRequest; codeChanged?: boolean;
  busy: boolean; error: string; notice?: string; reviewHref?: string;
  collapsed?: boolean; onToggle?: () => void; onReturnToCode?: () => void; runtimeMode?: RuntimeMode; diagnostic?: boolean;
};

export const Results = memo(function Results({ result, preview, request, codeChanged = false, busy, error, notice, reviewHref, collapsed = false, onToggle, onReturnToCode, runtimeMode = "FUNCTION", diagnostic = false }: ResultsProps) {
  const contentId = useId();
  const summary = result && !busy && !error ? executionSummary(result, runtimeMode, diagnostic, preview) : null;
  const visible = result?.status === "ERROR" ? [] : result?.results.filter(test => test.visible) ?? [];
  const firstFailure = visible.find(test => !test.passed);
  const hidden = result?.status === "ERROR" ? [] : result?.results.filter(test => !test.visible) ?? [];
  const singleProgram = runtimeMode === "PROGRAM" && result?.mode !== "tests" && visible.length === 1 && !visible[0].expectedFiles?.length && !visible[0].actualFiles?.length;
  const showOutputOnly = singleProgram && (visible[0].passed || visible[0].counterexample !== undefined);
  const output = showOutputOnly ? visible[0].output ?? String(visible[0].actual ?? "") : undefined;
  const programOutput = summary && output !== undefined && <div>
    <h3 className="text-xs font-medium text-muted-foreground">{preview === "prediction" ? "Salida del programa fijo" : "Salida de tu programa"}</h3>
    <pre className="mt-2 max-h-24 overflow-auto font-mono text-sm">{output.length ? output : "(el programa no mostró nada)"}</pre>
  </div>;
  const count = busy ? "Evaluando…" : error ? "No se pudo ejecutar" : !result ? "Sin ejecuciones"
    : result.status === "ERROR" ? "Sin calificación" : result.mode === "tests" ? "Archivo de pruebas"
    : result.mode === "custom" ? "Caso personal" : `${result.passedCount} / ${result.totalCount} pruebas`;
  return <section className="@container" aria-label="Resultados de ejecución">
    <div className="results-toolbar flex min-h-[42px] flex-wrap items-center gap-x-2 px-4 text-xs font-medium">
      <Terminal className="size-3.5 text-muted-foreground" aria-hidden="true" />Resultados
      <span className="mr-auto font-normal text-muted-foreground">{count}</span>
      {onReturnToCode && !collapsed && (busy || result || error) && <button type="button"
        className="hidden min-h-9 items-center gap-1 px-1 text-primary-text underline-offset-4 hover:underline min-[1200px]:inline-flex"
        onClick={onReturnToCode} aria-controls="workspace-code" aria-keyshortcuts="Escape" title="Volver al código (Esc)">
        <Undo2 className="size-4" aria-hidden="true" /><span className="@max-[40rem]:sr-only">Volver al código</span>
      </button>}
      {!error && (request ? <SentCode request={request} changed={codeChanged} /> : result && <span className="text-muted-foreground">Sin copia del código enviado</span>)}
      {onToggle && <Button variant="ghost" size="icon" className="hidden min-[1200px]:inline-flex" aria-label={collapsed ? "Expandir resultados" : "Contraer resultados"} aria-expanded={!collapsed} aria-controls={contentId} title={collapsed ? "Expandir resultados" : "Contraer resultados"} onClick={onToggle}>{collapsed ? <ChevronUp /> : <ChevronDown />}</Button>}
    </div>
    <div id={contentId} className={cn("px-4 py-3", collapsed && "min-[1200px]:hidden")}>
      {notice && <p role="status" className="mb-3 text-sm leading-6">{notice}</p>}
      <MotionRegion motionKey={busy ? "busy" : error || (result ? `${result.status}:${result.mode}:${result.passedCount}` : "empty")}>
      <div aria-live="polite" aria-atomic="true">
      {busy ? <div className="flex items-center gap-3 py-4"><Loader2 className="size-5 shrink-0 arc-spin text-primary" aria-hidden="true" /><p className="text-sm font-medium">Probando tu idea…</p></div>
        : error ? <div className="rounded-lg bg-surface p-3"><div className="flex items-center gap-2 text-sm font-medium"><Info className="size-4 text-destructive" aria-hidden="true" />No pudimos ejecutar el programa</div><p className="mt-2 text-sm leading-6 text-muted-foreground">{error}</p><p className="mt-3 text-xs text-muted-foreground">Puedes seguir escribiendo, explorar pistas{preview ? "." : " o consultar la solución."}</p></div>
        : !result || !summary ? <div className="py-4"><p className="text-sm">Aquí verás el resultado de tu código.</p><p className="mt-2 text-xs leading-6 text-muted-foreground">{preview === "project" || preview === "single" ? "Pulsa «Ejecutar ejemplos» para probar la plantilla." : preview === "prediction" ? "Escribe tu predicción antes de comprobarla." : diagnostic ? "Pulsa «Comprobar respuesta» cuando quieras probarlo." : "Pulsa «Comprobar solución» cuando quieras probarlo."}</p></div>
        : <div className="flex items-start gap-2.5">
            {result.status === "PASSED" ? <Check className="mt-0.5 size-5 shrink-0 text-success-text" aria-hidden="true" /> : result.status === "ERROR" ? <Info className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden="true" /> : <CircleX className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden="true" />}
            <div className="min-w-0 [overflow-wrap:anywhere]">
              <h3 className="text-sm font-bold">{summary.title}</h3>
              {summary.lines ? <>
                <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm">
                  <span>Línea {summary.lines.line}</span>
                  <span>Tu salida: <code className="font-bold whitespace-pre-wrap text-destructive">{summary.lines.actual}</code></span>
                  <span>Se esperaba: <code className="font-bold whitespace-pre-wrap">{summary.lines.expected}</code></span>
                </div>
                <p className="mt-1 text-sm">{summary.question}</p>
                <p className="mt-1 text-xs text-muted-foreground">{summary.detail}</p>
              </> : <>
                <p className="mt-1 text-sm leading-6">{summary.detail}</p>
                {summary.question && <p className="mt-1 text-sm">{summary.question}</p>}
              </>}
              {result.status !== "ERROR" && result.mode !== "tests" && <span className="sr-only">{result.passedCount} de {result.totalCount} pruebas superadas.</span>}
              {firstFailure && result.mode === "custom" && <p className="mt-1 text-xs text-muted-foreground">Tu predicción es el valor esperado. El caso personal no guarda progreso.</p>}
              {firstFailure && result.mode === "tests" && <p className="mt-1 text-xs text-muted-foreground">Tus pruebas no comprueban la cobertura ni guardan progreso.</p>}
            </div>
          </div>}
      </div>
      {summary && result && <>
          {programOutput && <div className="mt-4">{programOutput}</div>}
          <div className="mt-4 flex flex-col gap-2">{!showOutputOnly && visible.map((test, visibleIndex) => {
            const asText = runtimeMode === "PROGRAM";
            const plain = (value: Json | undefined) => String(value ?? "");
            const feedback = !test.passed && test !== firstFailure
              ? visibleDifference(test, runtimeMode) ?? executionFeedback(test.status, test.error) : null;
            return <Disclosure key={test.index} defaultOpen={!test.passed || visibleIndex === 0 && visible.length === 1} className="result-case rounded-lg bg-control px-3" triggerClassName="text-xs" title={<>
              {test.passed ? <Check className="size-3.5 shrink-0 text-success-text" aria-hidden="true" /> : <CircleX className="size-3.5 shrink-0 text-destructive" aria-hidden="true" />}{result.mode === "tests" ? "Archivo de pruebas" : singleProgram ? "Qué debes revisar" : `Comprobación ${test.index}`}
              <span className="ml-auto text-right text-muted-foreground">{test.passed ? result.mode === "tests" ? "Terminó con éxito" : "Correcto" : test.status === "timeout" ? "Límite de tiempo" : test.status === "assertion" ? "Falló una aserción" : test.status === "runtime" ? "Error de ejecución" : singleProgram ? "La salida no coincide" : "Resultado diferente"}</span>
            </>}>
            <div className="mb-3 flex min-w-0 flex-col gap-3 rounded-lg bg-surface-inset p-3 text-xs">
              {feedback && <p className="text-sm leading-6 [overflow-wrap:anywhere]">{feedback}</p>}
              {test.error && <Disclosure title="Detalle del error"><pre className="max-h-44 overflow-auto font-mono leading-6 whitespace-pre-wrap text-destructive">{test.error}</pre></Disclosure>}
              {asText ? <>
                {plain(test.input).length > 0 && <div><span className="text-muted-foreground">Entrada</span><pre className="mt-1 overflow-x-auto font-mono">{plain(test.input)}</pre></div>}
                <div className="result-comparison">
                  {(test.output !== undefined || "actual" in test) && <div className="result-value"><span className="text-muted-foreground">{preview === "prediction" ? "Salida del programa fijo" : "Salida de tu programa"}</span><pre>{(test.output ?? plain(test.actual)) || "(el programa no mostró nada)"}</pre></div>}
                  <div className="result-value"><span className="text-muted-foreground">{preview === "prediction" ? "Tu predicción" : "Salida esperada"}</span><pre>{plain(test.expected)}</pre></div>
                </div>
              </> : <>
                <div><span className="text-muted-foreground">Entrada</span><pre className="mt-1 overflow-x-auto font-mono">{JSON.stringify(test.input)}</pre></div>
                <div className="result-comparison">
                  {"actual" in test && <div className="result-value"><span className="text-muted-foreground">Tu resultado</span><pre>{JSON.stringify(test.actual)}</pre></div>}
                  <div className="result-value"><span className="text-muted-foreground">Resultado esperado</span><pre>{JSON.stringify(test.expected)}</pre></div>
                </div>
                {test.output !== undefined && <div><span className="text-muted-foreground">Salida del programa</span><pre className="mt-1 overflow-x-auto font-mono">{test.output.length ? test.output : "(sin salida)"}</pre></div>}
              </>}
              {(test.expectedFiles?.length || test.actualFiles?.length) ? <div className="grid gap-3 sm:grid-cols-2">
                {test.expectedFiles?.length ? <div><span className="text-muted-foreground">Archivos esperados</span>{test.expectedFiles.map(file=><div key={file.path} className="mt-2"><p className="font-mono">{file.path}</p><pre className="mt-1 overflow-x-auto whitespace-pre-wrap break-all">{file.content}</pre></div>)}</div> : null}
                {test.actualFiles?.length ? <div><span className="text-muted-foreground">Archivos generados</span>{test.actualFiles.map(file=><div key={file.path} className="mt-2"><p className="font-mono">{file.path}</p><pre className="mt-1 overflow-x-auto whitespace-pre-wrap break-all">{file.content}</pre></div>)}</div> : null}
              </div> : null}
            </div>
          </Disclosure>; })}</div>
          {hidden.length > 0 && <p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground"><LockKeyhole className="size-3.5 shrink-0" aria-hidden="true" />{hidden.filter(r => r.passed).length} de {hidden.length} pruebas ocultas superadas</p>}
          {result.status === "PASSED" && result.mode === "submit" && reviewHref &&
            <Link className="mt-4 inline-block min-h-9 py-2 text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground" href={reviewHref} prefetch={false}>Repasar desde cero</Link>}
        </>}
      </MotionRegion>
    </div>
  </section>;
});
