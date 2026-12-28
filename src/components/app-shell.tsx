"use client";
import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { Home, Code2, Route, ChartNoAxesCombined, Settings2, Shield, Volume2, VolumeX } from "lucide-react";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { useNavigationSounds } from "./navigation-sounds";
import { Button } from "./ui/button";
import { MotionRegion } from "./motion-region";
import { AccountMenu } from "./accounts/account-menu";

export type ShellUser = { name: string; email: string; role: string };
const navigation = [
  { href: "/inicio", label: "Inicio", icon: Home },
  { href: "/ejercicios", label: "Ejercicios", icon: Code2 },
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

export function AppShell({ children, user, workspace = false, header }: { children: React.ReactNode; user: ShellUser | null; workspace?: boolean; header?: React.ReactNode }) {
  const pathname = usePathname();
  const sound = useNavigationSounds();
  const soundLabel = sound.muted ? "Activar sonidos" : "Silenciar sonidos";
  const [signingOut, setSigningOut] = useState(false);
  const [logoutError, setLogoutError] = useState(false);

  async function signOut() {
    setSigningOut(true); setLogoutError(false);
    try {
      const result = await authClient.signOut();
      if (result.error) throw new Error();
      window.location.replace("/inicio");
    } catch { setLogoutError(true); }
    finally { setSigningOut(false); }
  }

  function link({ href, label, icon: Icon }: typeof navigation[number]) {
    const active = isActive(pathname, href);
    return <Link key={href} href={href} className="shell-nav-link" aria-current={active ? "page" : undefined}>
      <Icon aria-hidden="true" /><NavigationLabel label={label} />
    </Link>;
  }

  return <div className="shell" data-workspace={workspace || undefined} onClickCapture={workspace ? undefined : sound.navigate}>
    <div className="shell-main">
      <header className="shell-topbar">
        <div className="shell-topbar-context">
          <Logo className="design-brand" />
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
          {user ? <AccountMenu user={user} signingOut={signingOut} onSignOut={signOut} /> : !workspace && (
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
        return <Link key={href} href={href} className="shell-bottomnav-link" aria-current={active ? "page" : undefined}>
          <Icon aria-hidden="true" /><NavigationLabel label={label} />
        </Link>;
      })}
    </nav>}
  </div>;
}
