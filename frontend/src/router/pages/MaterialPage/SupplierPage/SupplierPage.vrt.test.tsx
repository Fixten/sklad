import { generatePath } from "react-router";
import { expect, test } from "vitest";
import { page } from "vitest/browser";

import pathsRouter from "@/router/paths.router";

import { renderPage, stubPageApi, suppliesFixtures } from "../testHarness";

const viewport = () => page.elementLocator(document.body);
const detailPath = generatePath(pathsRouter.supplierItem, { id: "5" });
const fixtures = {
  ...suppliesFixtures,
  suppliers: [
    {
      id: 5,
      name: "Столярный двор",
      description: "Оптовая база",
      url: "https://example.com",
      contact: "+7 000 000-00-00",
      created_at: "2026-01-01T00:00:00.000Z",
    },
  ],
};

test("renders supplier details", async () => {
  stubPageApi(fixtures);
  await renderPage(detailPath);

  await expect.element(page.getByText("Оптовая база")).toBeInTheDocument();
  await expect(viewport()).toMatchScreenshot();
});

test("renders supplier edit form", async () => {
  stubPageApi(fixtures);
  await renderPage(detailPath);

  await page.getByRole("button", { name: "Редактировать" }).click();

  await expect.element(page.getByLabelText("Название")).toBeInTheDocument();
  await expect(viewport()).toMatchScreenshot();
});
