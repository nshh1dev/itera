import { webTrials } from "@/app/web-trials";
import Routes from "./browser-routes";

export default function BrowserRoutes() {
  return <Routes trials={webTrials().map(({ slug, title, kind }) => ({
    slug, title, label: kind === "project" ? "Proyecto · " + slug.slice("python-logica-".length).replace("-", ".").toUpperCase()
      : kind === "prediction" ? "Predecir" : "Buscar un contraejemplo",
  }))} />;
}
