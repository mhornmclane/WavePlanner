import type { Page } from "@playwright/test";
import { baseline, fieldIds } from "../src/data";

export async function loadSingleWave(page: Page) {
  const scenario = { ...baseline(fieldIds(2025)), fieldYear: 2025, name: "Single wave" };
  await page.getByLabel("Import configuration JSON").setInputFiles({
    name: "single-wave.json", mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(scenario)),
  });
  await page.getByLabel("Dismiss notification").click();
}
