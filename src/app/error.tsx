"use client";
import Link from "next/link";
import { Button } from "@/components/ui/button";
export default function ErrorPage({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return <main id="main-content" className="empty-state min-h-[70dvh]"><h1 className="page-title">No se pudo cargar la página.</h1><p className="max-w-md text-base leading-7 text-muted-foreground">Inténtalo de nuevo en unos momentos.</p><div className="flex flex-wrap items-center justify-center gap-3"><Button onClick={retry}>Reintentar</Button><Button asChild variant="outline"><Link href="/inicio">Ir al inicio</Link></Button></div></main>;
}
