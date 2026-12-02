import { expect, test } from "vitest";
import { page } from "vitest/browser";

import pathsRouter from "@/router/paths.router";

import { renderPage, stubPageApi, suppliesFixtures } from "../testHarness";

const viewport = () => page.elementLocator(document.body);

test("renders create supplier form", async () => {
  stubPageApi({ ...suppliesFixtures, suppliers: [] });
  await renderPage(pathsRouter.supplierNew);

  await expect
    .element(page.getByRole("heading", { name: "Добавить поставщика" }))
    .toBeInTheDocument();
  await expect(viewport()).toMatchScreenshot();
});
