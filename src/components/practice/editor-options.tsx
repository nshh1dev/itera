"use client";
import Link from "next/link";
import { useState } from "react";
import { Copy, Files, Minus, Plus, RotateCcw, Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

type Props = {
  fontSize: number;
  onFontSize: (size: number) => void;
  simple: boolean;
  singleAction: boolean;
  autocomplete?: boolean;
  onAutocomplete: (enabled: boolean) => void;
  code: string;
  onReset: () => void;
  onPrevious?: () => void;
  project: boolean;
  pending: boolean;
  busy: boolean;
};

export function EditorOptions({ fontSize, onFontSize, simple, singleAction, autocomplete, onAutocomplete, code, onReset, onPrevious, project, pending, busy }: Props) {
  const [confirming, setConfirming] = useState(false);
  const [copyStatus, setCopyStatus] = useState("");

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setCopyStatus("Código copiado.");
    } catch {
      setCopyStatus("No se pudo copiar. Selecciona el texto en el editor y cópialo manualmente.");
    }
  }

  return <Dialog onOpenChange={open => {
    if (open) { setConfirming(false); setCopyStatus(""); }
  }}>
    <DialogTrigger asChild>
      <Button variant="ghost" size="icon" aria-label="Opciones del editor" title="Opciones del editor"><Settings2 /></Button>
    </DialogTrigger>
    <DialogContent className="max-w-md">
      {confirming ? <>
        <DialogTitle className="pr-7 text-lg font-semibold">¿Restablecer plantilla?</DialogTitle>
        <DialogDescription className="mt-3 text-sm leading-6 text-muted-foreground">{project ? "Se restablecerán todos los archivos del proyecto, no solo el actual." : "Se reemplazará tu código actual."} Tus intentos siguen en <Link className="text-link" href="/progreso">tu progreso</Link>.</DialogDescription>
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <DialogClose asChild><Button autoFocus variant="outline">Cancelar</Button></DialogClose>
          <DialogClose asChild><Button disabled={pending} onClick={onReset}>Restablecer</Button></DialogClose>
        </div>
      </> : <>
        <DialogTitle className="pr-7 text-lg font-semibold">Opciones del editor</DialogTitle>
        <DialogDescription className="mt-2 text-sm text-muted-foreground">Las preferencias se guardan en este navegador.</DialogDescription>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-1 text-sm">
          Tamaño del código
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" aria-label="Reducir tamaño del código" disabled={fontSize <= 12} onClick={() => onFontSize(fontSize - 1)}><Minus /></Button>
            <output className="w-6 text-center font-mono text-xs" aria-label="Tamaño del código">{fontSize}</output>
            <Button variant="ghost" size="icon" aria-label="Aumentar tamaño del código" disabled={fontSize >= 22} onClick={() => onFontSize(fontSize + 1)}><Plus /></Button>
          </div>
        </div>
        {autocomplete !== undefined && <label className="flex min-h-11 cursor-pointer items-center justify-between text-sm">
          Autocompletado
          <input type="checkbox" className="size-4 accent-primary" checked={autocomplete} onChange={event => onAutocomplete(event.target.checked)} />
        </label>}
        <div className="my-4 flex flex-wrap gap-2 border-y py-3">
          <Button variant="outline" size="sm" onClick={copyCode}><Copy />Copiar código</Button>
          {onPrevious && <DialogClose asChild><Button variant="outline" size="sm" disabled={busy || pending} onClick={onPrevious}><Files />Copiar hito anterior</Button></DialogClose>}
          <Button variant="ghost" size="sm" disabled={pending} onClick={() => setConfirming(true)}><RotateCcw />Restablecer plantilla</Button>
          <p role="status" className="text-sm empty:hidden">{copyStatus}</p>
        </div>
        <h3 className="text-sm font-bold">Atajos de teclado</h3>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Ctrl / ⌘ + Enter: {singleAction ? "comprobar solución" : "ejecutar ejemplos"}.<br />Ctrl / ⌘ + Shift + Enter: comprobar solución.
          <br />Esc en Resultados o Pistas: volver al código.
          {autocomplete && <><br />Ctrl + Espacio: mostrar sugerencias.<br />Tab o Enter: aceptar. Esc: descartar.</>}
          {!simple && <><br />Ctrl + M: permitir que Tab salga del editor.</>}
        </p>
      </>}
    </DialogContent>
  </Dialog>;
}
