import { expect, test } from "vitest";
import { page } from "vitest/browser";

import pathsRouter from "@/router/paths.router";

import { renderPage, stubPageApi, suppliesFixtures } from "../testHarness";

const viewport = () => page.elementLocator(document.body);

test("renders suppliers", async () => {
  stubPageApi(suppliesFixtures);
  await renderPage(pathsRouter.suppliers);

  await expect
    .element(page.getByRole("heading", { name: "Поставщики" }))
    .toBeInTheDocument();
  await expect(viewport()).toMatchScreenshot();
});

test("renders empty suppliers", async () => {
  stubPageApi({ ...suppliesFixtures, suppliers: [] });
  await renderPage(pathsRouter.suppliers);

  await expect.element(page.getByText("Поставщиков нет")).toBeInTheDocument();
  await expect(viewport()).toMatchScreenshot();
});
