import { webCatalog } from "@/app/web-trials";
import Routes from "./browser-routes";

export default function BrowserRoutes() {
  const { paths, trials } = webCatalog();
  return <Routes paths={paths} trials={trials.filter(item => item.kind !== "single").map(({ slug, title, kind }) => ({
    slug, title, label: kind === "project" ? "Proyecto · " + slug.slice("python-logica-".length).replace("-", ".").toUpperCase()
      : kind === "prediction" ? "Predecir" : "Buscar un contraejemplo",
  }))} />;
}
