"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Code2, Route, ChartNoAxesCombined, Settings2, Shield } from "lucide-react";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { Button } from "./ui/button";
import { MotionRegion } from "./motion-region";
import { AccountMenu } from "./account-menu";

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

export function AppShell({ children, user, workspace = false, header }: { children: React.ReactNode; user: ShellUser | null; workspace?: boolean; header?: React.ReactNode }) {
  const pathname = usePathname();
  const variant = workspace ? undefined
    : pathname === "/ejercicios" ? "terminal"
    : pathname === "/progreso" ? "orbit"
    : pathname === "/rutas" ? "atlas"
    : pathname.startsWith("/rutas/") ? "poster" : undefined;
  const horizontal = variant && variant !== "terminal";
  const [signingOut, setSigningOut] = useState(false);
  const [logoutError, setLogoutError] = useState(false);

  async function signOut() {
    setSigningOut(true); setLogoutError(false);
    try {
      const result = await authClient.signOut();
      if (result.error) throw new Error();
      window.location.replace("/");
    } catch { setLogoutError(true); }
    finally { setSigningOut(false); }
  }

  function link({ href, label, icon: Icon }: typeof navigation[number]) {
    const active = isActive(pathname, href);
    return <Link key={href} href={href} className="shell-nav-link" aria-current={active ? "page" : undefined}>
      <Icon aria-hidden="true" /><span>{label}</span>
    </Link>;
  }

  return <div className="shell" data-design={variant} data-workspace={workspace || undefined}>
    {!horizontal && <aside className="shell-sidebar" aria-label="Navegación principal">
      <div className="shell-brand"><Logo href="/inicio" /></div>
      <nav className="shell-nav" aria-label="Secciones">{navigation.map(link)}</nav>
      <div className="shell-nav-footer">
        {user?.role === "ADMIN" && link({ href: "/admin", label: "Administración", icon: Shield })}
        {link({ href: "/configuracion", label: "Configuración", icon: Settings2 })}
      </div>
    </aside>}

    <div className="shell-main">
      <header className="shell-topbar">
        <div className="shell-topbar-context">
          <Logo href="/inicio" className={horizontal ? "design-brand" : "shell-mobile-brand"} />
          {header}
        </div>
        {horizontal && <nav className="design-nav" aria-label="Secciones">{navigation.map(link)}</nav>}
        <div className="shell-topbar-actions">
          {horizontal && user?.role === "ADMIN" && link({ href: "/admin", label: "Administración", icon: Shield })}
          {horizontal && !user && link({ href: "/configuracion", label: "Configuración", icon: Settings2 })}
          <ThemeToggle />
          {user ? <AccountMenu user={user} signingOut={signingOut} onSignOut={signOut} /> : !workspace && <Button asChild variant="outline" size="sm"><Link href="/registro">Crear cuenta</Link></Button>}
        </div>
      </header>
      {logoutError && <p role="alert" className="shell-alert">No se pudo cerrar la sesión. Inténtalo de nuevo.</p>}
      {workspace ? children : <main id="main-content" className="shell-content"><MotionRegion>{children}</MotionRegion></main>}
    </div>

    {!workspace && <nav className="shell-bottomnav" aria-label="Navegación principal">
      {navigation.map(({ href, label, icon: Icon }) => {
        const active = isActive(pathname, href);
        return <Link key={href} href={href} className="shell-bottomnav-link" aria-current={active ? "page" : undefined}>
          <Icon aria-hidden="true" /><span>{label}</span>
        </Link>;
      })}
    </nav>}
  </div>;
}
