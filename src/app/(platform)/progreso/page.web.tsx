"use client";
import Link from "next/link";
import { useBrowserRoute } from "@/components/learning/use-browser-route";

export default function Progress() {
  const { steps, done, summary } = useBrowserRoute();
  return <div className="page-container">
    <p className="text-sm font-bold text-primary-text">La excursión · Prueba local</p>
    <h1 className="page-title">Progreso</h1>
    <p className="my-4">{summary}</p>
    <progress className="w-full accent-primary" max={steps.length} value={done} aria-label="Progreso de la ruta" />
    {steps.map(({ slug, title, progress, href, solved }) => <section key={slug} className="border-b py-6">
      <h2 className="text-2xl"><Link href={href} className="text-link">{title}</Link></h2>
      <p>{solved ? progress?.assisted ? "Superado con ayuda" : "Superado sin ayuda" : "Pendiente"} · Intentos evaluados {progress?.checks ?? 0}</p>
    </section>)}
    <p className="mt-6">El avance de estas dos prácticas pertenece a este navegador y es independiente de las cuentas de Itera.</p>
  </div>;
}
