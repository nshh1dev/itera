import { webCatalog } from "@/app/web-trials";
import { BrowserPathView } from "./browser-path";
import "../routes.css";

export function generateStaticParams() {
  return webCatalog().paths.map(({ slug }) => ({ slug }));
}

export default async function Path({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { paths, modules, cards } = webCatalog();
  return <BrowserPathView path={paths.find(path => path.slug === slug)!}
    modules={modules.filter(unit => unit.path === slug)} cards={cards.filter(card => card.pathSlug === slug)} />;
}
