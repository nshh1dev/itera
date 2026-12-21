import { Panorama } from "@/components/panorama";
import Link from "next/link";
import { ArrowRight, Code2, Route } from "lucide-react";
import { currentUser } from "@/server/auth";
import { getIntroPractice } from "@/server/practice/navigation";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { PracticeDemo } from "@/components/landing/practice-demo";
import { Disclosure } from "@/components/arc/disclosure";
import { levelNames } from "@/lib/types";

export const dynamic = "force-dynamic";

function landingAction(intro: Awaited<ReturnType<typeof getIntroPractice>> | null) {
  const lead = "Aprende lógica escribiendo código en Python.";
  if (!intro) return { href: "/inicio", label: "Continuar", closing: "Ir a Inicio", lead };
  if (intro.href) return { href: intro.href, label: "Empezar a aprender", closing: "Empezar desde cero", lead };
  return intro.hasExercises ? {
    href: "/ejercicios", label: "Explorar ejercicios",
    lead: "La ruta Desde cero aún no tiene ejercicios disponibles. Puedes practicar otros temas en el catálogo.",
  } : {
    href: "#demo-title", label: "Probar la demo",
    lead: "Todavía no hay ejercicios de Python publicados. Puedes probar la demostración de abajo.",
  };
}

export default async function LandingPage() {
  const user = await currentUser();
  const intro = user ? null : await getIntroPractice();
  const start = landingAction(intro);
  const canStart = !!user || !!intro?.href;
  return <div className="landing">
    <header className="landing-header landing-container">
      <Logo href="/" />
      <nav className="flex items-center gap-3 sm:gap-7" aria-label="Navegación">
        <Link href="/ejercicios" className="landing-nav-link hidden sm:inline-flex">Ejercicios</Link>
        <Link href="/rutas" className="landing-nav-link hidden sm:inline-flex">Rutas</Link>
        <ThemeToggle />
        <Link href={user ? "/inicio" : "/iniciar-sesion"} className="landing-nav-link inline-flex">{user ? "Mi espacio" : "Entrar"}</Link>
      </nav>
    </header>
    <main id="main-content">
      <section className="landing-hero landing-container" aria-labelledby="landing-title">
        <div className="landing-spread">
        <div className="landing-hero-copy">
          <h1 id="landing-title">Menos teoría.<br />Más intentos.</h1>
          <p className="landing-lead">{start.lead}</p>
          <div className="landing-hero-actions">
            <Button asChild size="lg"><Link href={start.href}>{start.label}<ArrowRight aria-hidden="true" /></Link></Button>
            {canStart && <Link href="/ejercicios" className="landing-quiet-link">Explorar ejercicios<ArrowRight className="size-3.5" aria-hidden="true" /></Link>}
          </div>
          {intro?.hasExercises && <p className="mt-4 max-w-prose text-sm leading-6 text-muted-foreground">Puedes escribir sin cuenta. Para ejecutar tu código y guardar el progreso, inicia sesión.</p>}
        </div>
        <Panorama />
        </div>
        <div className="landing-hero-product">
          <PracticeDemo />
          <div className="landing-demo-footnote"><span>Demo interactiva · código fijo</span>{canStart && <Link href={start.href} className="landing-quiet-link">Ir a practicar<ArrowRight className="size-3.5" aria-hidden="true" /></Link>}</div>
        </div>
      </section>
      {(user || intro?.hasExercises) && <section className="landing-explore" aria-labelledby="explore-title">
        <div className="landing-container landing-explore-grid">
          <div className="landing-explore-copy">
            <Route className="size-6 text-muted-foreground" strokeWidth={1.5} aria-hidden="true" />
            <h2 id="explore-title">Elige tu<br />próximo reto.</h2>
            <Link href="/rutas" className="landing-quiet-link">Ver rutas<ArrowRight className="size-4" aria-hidden="true" /></Link>
          </div>
          <div className="landing-explore-options">
            <form action="/ejercicios" className="landing-finder" aria-label="Encuentra tu ejercicio">
              <fieldset><legend>¿Qué quieres practicar?</legend>
                <div className="grid gap-4">
                  <div><label htmlFor="landing-level" className="field-label">Nivel</label><select id="landing-level" name="nivel" defaultValue="INITIATION" className="field">{Object.entries(levelNames).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div>
                </div>
                <Button type="submit" variant="outline" className="mt-5 w-full">Ver ejercicios de este nivel<ArrowRight aria-hidden="true" /></Button>
              </fieldset>
            </form>
            {canStart && <Link href={user ? "/progreso" : "/rutas/desde-cero?lenguaje=python"} className="landing-route-link">
              <span className="landing-route-mark" aria-hidden="true"><span /><span /><span /></span>
              {user ? <div><h3>Mi progreso</h3><p>Consulta tus ejercicios e intentos.</p></div>
                : <div><h3>Desde cero</h3><p>Tu primera línea de código.</p></div>}
              <ArrowRight className="ml-auto size-5 shrink-0" aria-hidden="true" />
            </Link>}
            <Disclosure title="¿Cómo funciona?" className="mt-5 px-3"><ol className="flex flex-col gap-3 pb-4 text-sm leading-6 text-muted-foreground"><li>1. Entiende el reto.</li><li>2. Escribe y prueba tu código.</li><li>3. Compara y vuelve a intentarlo.</li></ol><p className="pb-4 text-sm leading-6 text-muted-foreground">Pistas y soluciones cuando las necesites. Cuenta y progreso en tu computadora.</p></Disclosure>
          </div>
        </div>
      </section>}
      <section className="landing-closing landing-container" aria-labelledby="closing-title">
        <div><Code2 className="mb-4 size-6 text-muted-foreground" aria-hidden="true" /><h2 id="closing-title">Un intento<br />más cerca.</h2></div>
        <Button asChild size="lg"><Link href={start.href}>{start.closing ?? start.label}<ArrowRight aria-hidden="true" /></Link></Button>
      </section>
    </main>
    <footer className="landing-footer landing-container"><Logo href="/" /><div className="flex flex-wrap gap-5"><Link href="/ejercicios" className="landing-quiet-link">Ejercicios</Link><Link href="/rutas" className="landing-quiet-link">Rutas</Link></div></footer>
  </div>;
}
