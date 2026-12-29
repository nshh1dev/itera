"use client";

import { Star } from "lucide-react";
import { useState } from "react";
import type { Activity } from "@/lib/browser-work";
import { notifyReaders, withStorage } from "@/lib/browser-storage";
import { storageMessage } from "@/lib/browser-notebook";
import { Button } from "@/components/ui/button";

export function BrowserFavorite({ activity, active, title, refresh }: {
  activity: Activity; active?: boolean; title: string; refresh?: () => Promise<void>;
}) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const label = (active ? "Quitar de favoritos: " : "Guardar en favoritos: ") + title;
  return <div className="flex flex-col items-end">
    <Button variant="ghost" size="icon" aria-label={label} title={label} disabled={active === undefined || busy}
      aria-pressed={!!active} onClick={async () => {
        setBusy(true);
        try {
          await withStorage(db => db.record({ kind: "favorite", ref: activity, active: !active }));
          setError("");
          notifyReaders();
          await refresh?.();
        } catch (error) { setError(storageMessage(error)); }
        finally { setBusy(false); }
      }}><Star aria-hidden="true" className={active ? "fill-current text-primary-text" : ""} /></Button>
    {error && <p role="alert" className="max-w-40 text-sm">{error}</p>}
  </div>;
}
