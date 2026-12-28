"use client";
import { useEffect, useRef, useState } from "react";
import { journalKey } from "@/lib/practice-journal";
import { Button } from "@/components/ui/button";

function readNote(key: string) {
  try { return localStorage.getItem(key) ?? ""; }
  catch { return null; }
}

type Props = { userId: string; slug: string; language: string; onDone?: () => void };

export function Notebook({ userId, slug, language, onDone }: Props) {
  const key = journalKey(userId, language, slug);
  const field = useRef<HTMLTextAreaElement>(null);
  const [initial] = useState(() => readNote(key));
  const last = useRef(initial);
  const [note, setNote] = useState(initial ?? "");
  const [message, setMessage] = useState("");
  const [error, setError] = useState(initial === null ? "No se pudo leer el apunte de este navegador." : "");
  useEffect(() => {
    function sync(event: StorageEvent) {
      if (event.key !== null && event.key !== key) return;
      const saved = readNote(key);
      if (saved === last.current) return;
      // Una edición en curso o sin guardar nunca se sustituye desde otra pestaña.
      if (saved === null || document.activeElement === field.current || last.current !== field.current?.value) {
        setError("No se pudo confirmar la última copia. Copia tu texto antes de volver a abrir el apunte.");
        return;
      }
      last.current = saved;
      setNote(saved);
      setError("");
      setMessage("Apunte actualizado desde otra pestaña.");
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [key]);

  function change(value: string) {
    setNote(value);
    if (last.current === null || readNote(key) !== last.current) {
      setError("No se pudo confirmar la última copia. Conserva tu texto y revisa si cambió en otra pestaña.");
      return;
    }
    try {
      if (value) localStorage.setItem(key, value);
      else localStorage.removeItem(key);
      last.current = value;
      setError("");
      setMessage(value ? "Apunte guardado en este navegador." : "Apunte eliminado.");
    } catch { setError("No se pudo guardar. Copia el apunte antes de salir."); }
  }
  return <>
    <label className="block font-bold">Mi apunte de este ejercicio
      <textarea ref={field} autoFocus={!!onDone} className="field mt-2 min-h-32 resize-y font-normal" rows={5} maxLength={4000} value={note}
        placeholder="¿Qué aprendiste? ¿Qué harías distinto la próxima vez?" onChange={event => change(event.target.value)} />
    </label>
    <p className="py-2 text-sm leading-5 text-muted-foreground">Se guarda al escribir, solo en este navegador. Vacía el campo para borrar el apunte.</p>
    <p className="min-h-7 text-sm" role="status">{error || message}</p>
    {onDone && <Button type="button" variant={error ? "outline" : "default"} onClick={onDone}>{error ? "Cerrar sin guardar" : "Listo"}</Button>}
  </>;
}
