"use client";
import { useRef, useState } from "react";
import { NotebookPen } from "lucide-react";
import { journalKey } from "@/lib/practice-journal";
import { Disclosure } from "@/components/arc/disclosure";

function readNote(key: string) {
  try { return localStorage.getItem(key) ?? ""; }
  catch { return null; }
}

export function Notebook({ userId, slug, language }: { userId: string; slug: string; language: string }) {
  const key = journalKey(userId, language, slug);
  return <Disclosure defer triggerClassName="help-row" title={<><NotebookPen aria-hidden="true" />Mi cuaderno</>}>
    <Note key={key} storageKey={key} />
  </Disclosure>;
}

function Note({ storageKey: key }: { storageKey: string }) {
  const [initial] = useState(() => readNote(key));
  const last = useRef(initial);
  const [note, setNote] = useState(initial ?? "");
  const [message, setMessage] = useState(initial === null ? "No se pudieron leer las notas de este navegador." : "");
  function change(value: string) {
    setNote(value);
    if (last.current === null || readNote(key) !== last.current) {
      setMessage("No se pudo confirmar la última copia. Conserva tu texto y revisa si cambió en otra pestaña.");
      return;
    }
    try {
      if (value) localStorage.setItem(key, value);
      else localStorage.removeItem(key);
      last.current = value;
      setMessage(value ? "Nota guardada en este navegador." : "Nota eliminada.");
    } catch { setMessage("No se pudo guardar. Copia la nota antes de salir."); }
  }
  return <>
    <label className="text-sm">Notas de este ejercicio
      <textarea className="field mt-2 min-h-32 resize-y" rows={5} maxLength={4000} value={note}
        placeholder="¿Qué aprendiste? ¿Qué probarías la próxima vez?" onChange={event => change(event.target.value)} />
    </label>
    <p className="py-2 text-xs leading-5 text-muted-foreground">Solo en este navegador. Vacía el texto para borrar la nota. Evita guardar datos privados en equipos compartidos.</p>
    <p className="pb-2 text-sm" role="status">{message}</p>
  </>;
}
