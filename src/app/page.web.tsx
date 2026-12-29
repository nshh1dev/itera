import Link from "next/link";

export default function Start() {
  return <main id="main-content">
    <meta httpEquiv="refresh" content="0;url=/inicio" />
    <Link className="text-link" prefetch={false} href="/inicio">Ir a Inicio</Link>
  </main>;
}
