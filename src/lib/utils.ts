import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }
// Búsqueda insensible a mayúsculas y acentos: "numeros" encuentra "números".
export function searchNormalize(value: string) {
  return value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase("es");
}
const FALLBACK_RETURN_TO = "/inicio";

// Decodifica solo los escapes válidos para no fallar con un "%" suelto.
function decodeEscapes(value: string) {
  return value.replace(/%[0-9a-f]{2}/gi, escape => {
    try { return decodeURIComponent(escape); } catch { return escape; }
  });
}

function decodeFully(value: string) {
  let decoded = value;
  for (let round = 0; round < 8; round += 1) {
    const next = decodeEscapes(decoded);
    if (next === decoded) return decoded;
    decoded = next;
  }
  return null;
}

export function safeReturnTo(value: string | null | undefined) {
  if (!value || !value.startsWith("/")) return FALLBACK_RETURN_TO;
  // El query y el fragmento son opacos: una URL absoluta codificada dentro de
  // ellos no cambia el destino. Solo se valida la ruta.
  const path = value.split(/[?#]/, 1)[0];
  const decoded = decodeFully(path);
  if (!decoded || !decoded.startsWith("/") || decoded.includes("//") || decoded.includes("\\")) return FALLBACK_RETURN_TO;
  // El navegador elimina tabuladores y saltos de línea al resolver la URL:
  // "/\t/evil.example" acabaría siendo "//evil.example". Rechazarlos en la ruta.
  if (/[\u0000-\u001f\u007f]/.test(decoded)) return FALLBACK_RETURN_TO;
  return value;
}
