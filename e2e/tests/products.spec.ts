import { expect, test, type Page } from "@playwright/test";

async function runPaletteAction(page: Page, label: string) {
  await page.getByPlaceholder("Начать работу").click();
  await page.getByRole("option", { name: label }).click();
}

test("product palette navigates to add product page", async ({ page }) => {
  await page.goto("/products");
  await runPaletteAction(page, "Добавить изделие");

  await expect(
    page.getByRole("heading", { name: "Добавить изделие", level: 1 }),
  ).toBeVisible();
});

test("product palette navigates to templates list", async ({ page }) => {
  await page.goto("/products");
  await runPaletteAction(page, "Шаблоны");

  await expect(
    page.getByRole("heading", { name: "Шаблоны изделий", level: 1 }),
  ).toBeVisible();
});
