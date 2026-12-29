import "server-only";
import { readFileSync } from "node:fs";
import type { BrowserCard, BrowserModule, BrowserPath, Trial } from "@/lib/browser-trials";

type Catalog = { cards: BrowserCard[]; paths: BrowserPath[]; modules: BrowserModule[]; trials: Trial[] };
let catalog: Catalog | undefined;

// Solo la exportación lee el archivo temporal con la proyección pública.
export function webCatalog(): Catalog {
  const data = process.env.ITERA_WEB_TRIALS;
  if (!data) throw new Error("Prepara la vista previa con npm run build:web.");
  return catalog ??= JSON.parse(readFileSync(data, "utf8"));
}

export const webTrials = () => webCatalog().trials;

export const listings = () => webCatalog().cards.map(({ id, title, origin, version, pathSlug }) =>
  ({ id, title, origin, version, pathSlug }));
