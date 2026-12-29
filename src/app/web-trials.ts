import "server-only";
import { gunzipSync } from "node:zlib";
import type { Trial } from "@/lib/browser-trials";

// El proceso de exportación prepara la selección pública antes de iniciar Next.
export function webTrials(): Trial[] {
  const data = process.env.ITERA_WEB_TRIALS;
  if (!data) throw new Error("Prepara la vista previa con npm run build:web.");
  return JSON.parse(gunzipSync(Buffer.from(data, "base64")).toString());
}
