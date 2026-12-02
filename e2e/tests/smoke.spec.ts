import { expect, test } from "@playwright/test";

test("home page renders the app shell", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle("Sklad");
  await expect(page.getByRole("banner")).toContainText("Sklad");
  await expect(page.getByRole("link", { name: "Материалы" })).toBeVisible();
});

test("navigates between pages", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("link", { name: "Материалы" }).click();
  await expect(page).toHaveURL("/materials");
  await expect(
    page.getByRole("heading", { name: "Материалы", level: 1 }),
  ).toBeVisible();

  await page.getByPlaceholder("Начать работу").click();
  await page.getByRole("option", { name: "Добавить поставку" }).click();
  await expect(page).toHaveURL("/materials/supply");
});
