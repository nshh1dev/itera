import { listings } from "@/app/web-trials";
import { BrowserHome } from "./browser-home";

export default function Home() {
  return <BrowserHome cards={listings()} />;
}
