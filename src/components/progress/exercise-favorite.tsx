"use client";

import { Star } from "lucide-react";
import { useState, useTransition } from "react";
import { setExerciseFavorite } from "@/server/progress/favorites";
import { Button } from "@/components/ui/button";

type Props = { userId: string; exerciseId: string; language: string; title: string; favorite: boolean };

export function ExerciseFavorite({ title, ...source }: Props) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const label = `${source.favorite ? "Quitar de favoritos" : "Guardar en favoritos"}: ${title}`;
  return <div className="flex shrink-0 items-center">
    <Button type="button" variant="ghost" size="icon" aria-pressed={source.favorite}
      aria-label={label} title={label} loading={pending} onClick={() => start(async () => {
        try { setError(await setExerciseFavorite({ ...source, favorite: !source.favorite })); }
        catch { setError("No se pudo guardar. Vuelve a intentarlo."); }
      })}>
      <Star aria-hidden="true" className={source.favorite ? "fill-current text-primary-text" : ""} />
    </Button>
    {error && <p role="alert" className="max-w-28 text-xs text-destructive">{error}</p>}
  </div>;
}
