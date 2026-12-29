import { createHash } from "node:crypto";
import { webCatalog } from "@/app/web-trials";
import { BrowserTraining } from "./browser-training";

export default function Training() {
  const { cards, trials } = webCatalog();
  const bank = cards.flatMap((card, i) => card.origin !== "training" ? [] : [{
    ...card, integrity: "sha256-" + createHash("sha256").update(JSON.stringify(trials[i])).digest("base64"),
  }]);
  return <BrowserTraining bank={bank} />;
}
