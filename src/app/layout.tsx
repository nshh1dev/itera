import type { Metadata } from "next";
import localFont from "next/font/local";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";
import "./atlas.css";
import "@/components/arc/motion.css";
import { MotionProvider } from "@/components/arc/motion-provider";

const nunito = localFont({
  src: [
    { path: "./fonts/nunito.ttf", weight: "200 1000", style: "normal" },
    { path: "./fonts/nunito-italic.ttf", weight: "200 1000", style: "italic" },
  ],
  variable: "--font-nunito",
  display: "swap",
});

export const metadata: Metadata = { title: { default: "Itera — Un intento más cerca", template: "%s · Itera" }, description: "Tu espacio para aprender y fortalecer la lógica de programación. Practica a tu ritmo, en tu computadora.", robots: { index: false, follow: false } };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="es" className={nunito.variable} suppressHydrationWarning><body><ThemeProvider><MotionProvider><a href="#main-content" className="skip-link">Saltar al contenido</a>{children}</MotionProvider></ThemeProvider></body></html>;
}
