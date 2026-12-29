import { webCatalog } from "@/app/web-trials";
import { BrowserTraining } from "./browser-training";

export default function Training() {
  return <BrowserTraining bank={webCatalog().cards.filter(card => card.origin === "training")} />;
}
