import { conceptsTitle, functionUrl } from "../support/workspace";
import { mkdir } from "node:fs/promises";
import { test, expect } from "@playwright/test";

for (const theme of ["light", "dark"] as const) {
  for (const width of [390, 1440]) {
    test(`ayudas desplegables con teclado: ${theme}, ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 760 });
      await page.emulateMedia({ colorScheme: theme });
      await page.goto(functionUrl);
      const hints = page.getByRole("button", { name: conceptsTitle, exact: true });
      await hints.focus();
      await hints.press("Enter");
      await expect(hints).toHaveAttribute("aria-expanded", "true");
      await hints.press("Enter");
      await expect(hints).toHaveAttribute("aria-expanded", "false");
      await expect(hints).toBeFocused();
      const theory = page.getByRole("button", { name: "Teoría y objetivos", exact: true });
      await expect(theory).toHaveAttribute("aria-expanded", "false");
      await theory.focus();
      await theory.press("Space");
      await expect(theory).toHaveAttribute("aria-expanded", "true");
      await expect(page.getByRole("region", { name: "Teoría y ejemplo", exact: true })).toBeVisible();
      await theory.press("Space");
      await expect(theory).toHaveAttribute("aria-expanded", "false");
      await expect(theory).toBeFocused();
      await mkdir(".local/screenshots", { recursive: true });
      await page.screenshot({ path: `.local/screenshots/controls-${theme}-${width}.png`, fullPage: true });
    });
  }
}
