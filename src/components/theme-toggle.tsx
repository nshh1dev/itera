"use client";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { Button } from "./ui/button";
export function ThemeToggle({ onChange }: { onChange?: (dark: boolean) => void }) {
  const { resolvedTheme, setTheme } = useTheme();
  function toggle() {
    const dark = resolvedTheme !== "dark";
    setTheme(dark ? "dark" : "light");
    onChange?.(dark);
  }
  return <Button variant="ghost" size="icon" aria-label="Cambiar tema claro u oscuro" title="Cambiar apariencia" onClick={toggle}><Sun className="hidden dark:block" /><Moon className="dark:hidden" /></Button>;
}
