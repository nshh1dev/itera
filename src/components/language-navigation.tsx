import Link from "next/link";
import { isLanguageAvailable, languages, languageNames, type Language } from "@/lib/types";

export function LanguageNavigation({ language, pathname, label = "Lenguaje del progreso" }: { language: Language; pathname: string; label?: string }) {
  return <nav aria-label={label} className="segmented-control mt-5 flex-wrap">{languages.map(item => isLanguageAvailable(item)
    ? <Link key={item} href={`${pathname}?lenguaje=${item}`} aria-current={item === language ? "page" : undefined} className="segment">{languageNames[item]}</Link>
    : <span key={item} className="segment cursor-not-allowed opacity-50" aria-disabled="true" title="Disponible próximamente">{languageNames[item]} · Próximamente</span>)}</nav>;
}
