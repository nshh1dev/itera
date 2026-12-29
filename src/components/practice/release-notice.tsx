"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { checking, watchChecks } from "@/lib/browser-execution";
import { downloadCopy, type BrowserNotebook } from "@/lib/browser-notebook";
import { storageVersion } from "@/lib/browser-storage";
import { Button } from "@/components/ui/button";

async function readRelease(signal?: AbortSignal) {
  const timeout = AbortSignal.timeout(10000);
  const response = await fetch("/version.json", {
    cache: "no-store", credentials: "omit", redirect: "error", signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });
  if (!response.ok) throw new Error();
  const { id, storage } = await response.json();
  if (typeof id !== "string" || !/^[a-f0-9]{32}$/.test(id) || !Number.isInteger(storage)) throw new Error();
  return { id, compatible: storage === storageVersion };
}

export function ReleaseNotice({ book }: { book: BrowserNotebook }) {
  const [release, setRelease] = useState<Awaited<ReturnType<typeof readRelease>>>();
  const [retry, setRetry] = useState(false);
  const [loading, setLoading] = useState(false);
  const busy = useSyncExternalStore(watchChecks, checking, () => false);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function check() {
      if (document.hidden) return;
      try {
        const next = await readRelease(signal);
        if (!signal.aborted) setRelease(next.id === process.env.NEXT_PUBLIC_ITERA_RELEASE ? undefined : next);
      } catch { /* No interrumpir el trabajo si el sitio no responde. */ }
    }
    void check();
    window.addEventListener("focus", check, { signal });
    window.addEventListener("online", check, { signal });
    const interval = setInterval(check, 5 * 60 * 1000);
    return () => { controller.abort(); clearInterval(interval); };
  }, []);

  if (!release) return null;
  async function update() {
    setLoading(true);
    setRetry(false);
    try {
      const next = await readRelease();
      // Mientras se comprobaba la entrega se pudo editar, enviar o dejar el taller.
      if (!book.canReload || checking()) return;
      if (next.compatible && next.id === release?.id) location.reload();
      else setRelease(next.id === process.env.NEXT_PUBLIC_ITERA_RELEASE ? undefined : next);
    } catch { setRetry(true); }
    finally { setLoading(false); }
  }
  return <div className="flex flex-wrap items-center gap-2 border-b bg-surface px-4 py-2 text-sm">
    <p role="status" className="mr-auto">{!release.compatible ? "La otra versión no es compatible con tu cuaderno. Guarda una copia antes de salir."
      : retry ? "No se pudo comprobar la versión. Revisa tu conexión y vuelve a intentarlo."
      : busy ? "Hay una nueva versión. Espera a que termine la comprobación."
      : book.dirty || book.error ? "Hay una nueva versión. Guarda los cambios antes de actualizar."
      : "Hay una nueva versión de Itera."}</p>
    {release.compatible
      ? <Button size="sm" disabled={busy || !book.canReload || loading} onClick={update}>Actualizar</Button>
      : <Button size="sm" onClick={() => void book.download(downloadCopy)}>Descargar copia</Button>}
    <Button size="sm" variant="ghost" disabled={loading} onClick={() => setRelease(undefined)}>Más tarde</Button>
  </div>;
}
