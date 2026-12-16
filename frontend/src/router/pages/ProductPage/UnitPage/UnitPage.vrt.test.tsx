import { expect, test } from "vitest";
import { page } from "vitest/browser";

import { recordExistingItem } from "./detailFixtures";
import { renderDetailPage, stubDetailPageApi } from "./testHarness";

const viewport = () => page.elementLocator(document.body);

test("renders produced item detail", async () => {
  stubDetailPageApi();
  await renderDetailPage();

  await expect.element(page.getByText("Табурет")).toBeInTheDocument();
  await expect.element(page.getByText("Итого: 130 ₽")).toBeInTheDocument();
  await expect(viewport()).toMatchScreenshot();
});

test("renders recorded existing item detail", async () => {
  stubDetailPageApi({ item: recordExistingItem });
  await renderDetailPage(2);

  await expect.element(page.getByText("Табурет")).toBeInTheDocument();
  await expect
    .element(page.getByText("Стоимость не рассчитана"))
    .toBeInTheDocument();
  await expect(viewport()).toMatchScreenshot();
});
