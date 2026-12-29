"use client";
import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { Home, Route, ChartNoAxesCombined, Settings2, Shield, Volume2, VolumeX } from "lucide-react";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { useNavigationSounds } from "./navigation-sounds";
import { Button } from "./ui/button";
import { MotionRegion } from "./motion-region";

export type ShellUser = { name: string; email: string; role: string };
const navigation = [
  { href: "/inicio", label: "Inicio", icon: Home },
  { href: "/rutas", label: "Rutas", icon: Route },
  { href: "/progreso", label: "Progreso", icon: ChartNoAxesCombined },
];

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavigationLabel({ label }: { label: string }) {
  const { pending } = useLinkStatus();
  return <span aria-busy={pending} className={pending ? "arc-loading underline decoration-dotted underline-offset-4" : undefined}>{label}</span>;
}

export function ShellFrame({ children, user, workspace = false, header, account, logoutError, local = false }: {
  children: React.ReactNode; user: ShellUser | null; workspace?: boolean; header?: React.ReactNode;
  account?: React.ReactNode; logoutError?: boolean; local?: boolean;
}) {
  const pathname = usePathname();
  const sound = useNavigationSounds();
  const prefetch = local ? false : undefined;
  const soundLabel = sound.muted ? "Activar sonidos" : "Silenciar sonidos";
  function link({ href, label, icon: Icon }: typeof navigation[number]) {
    const active = isActive(pathname, href);
    return <Link key={href} href={href} prefetch={prefetch} className="shell-nav-link" aria-current={active ? "page" : undefined}>
      <Icon aria-hidden="true" /><NavigationLabel label={label} />
    </Link>;
  }

  return <div className="shell" data-workspace={workspace || undefined} onClickCapture={workspace ? undefined : sound.navigate}>
    <div className="shell-main">
      <header className="shell-topbar">
        <div className="shell-topbar-context">
          <Logo className="design-brand" prefetch={prefetch} />
          {header}
        </div>
        {!workspace && <nav className="design-nav" aria-label="Secciones">{navigation.map(link)}</nav>}
        <div className="shell-topbar-actions">
          {!workspace && user?.role === "ADMIN" && link({ href: "/admin", label: "Administración", icon: Shield })}
          {!workspace && !user && link({ href: "/configuracion", label: "Configuración", icon: Settings2 })}
          {!workspace && <Button variant="ghost" size="icon" aria-label={soundLabel} title={soundLabel} onClick={sound.toggle}>
            {sound.muted ? <VolumeX aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
          </Button>}
          <ThemeToggle onChange={workspace ? undefined : sound.theme} />
          {user ? account : !workspace && !local && (
            <Button asChild variant="outline" size="sm">
              {pathname === "/inicio" ? <Link href="/iniciar-sesion">Entrar</Link> : <Link href="/registro">Crear cuenta</Link>}
            </Button>
          )}
        </div>
      </header>
      {logoutError && <p role="alert" className="shell-alert">No se pudo cerrar la sesión. Inténtalo de nuevo.</p>}
      {workspace ? children : <main id="main-content" className="shell-content"><MotionRegion>{children}</MotionRegion></main>}
    </div>

    {!workspace && <nav className="shell-bottomnav" aria-label="Navegación principal">
      {navigation.map(({ href, label, icon: Icon }) => {
        const active = isActive(pathname, href);
        return <Link key={href} href={href} prefetch={prefetch} className="shell-bottomnav-link" aria-current={active ? "page" : undefined}>
          <Icon aria-hidden="true" /><NavigationLabel label={label} />
        </Link>;
      })}
    </nav>}
  </div>;
}
