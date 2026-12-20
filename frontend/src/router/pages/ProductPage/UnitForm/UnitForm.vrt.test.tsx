import { expect, test } from "vitest";
import { page } from "vitest/browser";

import { renderUnitForm } from "./testHarness";

const viewport = () => page.elementLocator(document.body);

test("renders the produce form", async () => {
  await renderUnitForm();

  await expect
    .element(page.getByLabelText("Поставка").nth(0))
    .toBeInTheDocument();
  await expect(viewport()).toMatchScreenshot();
});

test("renders the record-existing form", async () => {
  await renderUnitForm();
  await page.getByRole("button", { name: "Добавить существующее" }).click();

  await expect
    .element(page.getByLabelText("Поставка").nth(0))
    .not.toBeInTheDocument();
  await expect(viewport()).toMatchScreenshot();
});
