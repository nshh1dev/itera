import { webCatalog } from "@/app/web-trials";
import { BrowserDiagnosis } from "./browser-diagnosis";

export default function Diagnosis() {
  const { paths, trials } = webCatalog();
  return <BrowserDiagnosis paths={paths.map(({ slug, title, level, diagnostics }) => ({
    slug, title, level, questions: diagnostics.map(id => {
      const item = trials.find(trial => trial.slug === id);
      if (item?.kind !== "single" || item.origin !== "route") throw new Error("Falta el ejemplo de diagnóstico.");
      const { slug, title, statement, starter, version, runtime, examples } = item;
      return { slug, title, statement, starter, version, runtime, ...examples[0] };
    }),
  }))} />;
}
