import { listings } from "@/app/web-trials";
import { BrowserProgress } from "./browser-progress";

export default function Progress() {
  return <BrowserProgress cards={listings()} />;
}
