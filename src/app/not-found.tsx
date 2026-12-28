import Link from "next/link";
import { Button } from "@/components/ui/button";
export default function NotFound() { return <main id="main-content" className="empty-state min-h-[70dvh]"><h1 className="page-title">No encontramos esta página.</h1><p className="max-w-md text-base leading-7 text-muted-foreground">El enlace puede haber cambiado. Busca tu próximo ejercicio en Rutas.</p><Button asChild className="mt-3"><Link href="/rutas">Explorar rutas</Link></Button><Link href="/inicio" className="text-link">Volver a mi espacio</Link></main>; }
