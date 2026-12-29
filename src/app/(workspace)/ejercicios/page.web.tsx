import Link from "next/link";

export default function Exercises() {
  return <main id="main-content">
    <meta httpEquiv="refresh" content="0;url=/rutas" />
    <Link className="text-link" prefetch={false} href="/rutas">Ir a Rutas</Link>
  </main>;
}
