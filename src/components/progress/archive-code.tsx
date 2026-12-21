"use client";

import { useEffect, useState } from "react";

// Solo se monta al desplegar este registro. El servidor vuelve a comprobar la sesión.
export function ArchiveCode({ id, type, label }: { id: string; type: "borrador" | "intento"; label: string }) {
  const [code, setCode] = useState<string | null>();
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/progreso/archivo/${encodeURIComponent(id)}?tipo=${type}`, { signal: controller.signal, cache: "no-store" })
      .then(async response => response.ok ? await response.json() : null)
      .then(text => { if (!controller.signal.aborted) setCode(typeof text === "string" ? text : null); })
      .catch(() => { if (!controller.signal.aborted) setCode(null); });
    return () => controller.abort();
  }, [id, type, retry]);

  if (code === undefined) return <p role="status">Cargando código…</p>;
  if (code === null) return <p role="alert">No se pudo consultar el código. <button type="button" className="text-link" onClick={() => { setCode(undefined); setRetry(n => n + 1); }}>Reintentar</button></p>;
  return <pre tabIndex={0} aria-label={label} className="code-block mt-3"><code>{code}</code></pre>;
}
