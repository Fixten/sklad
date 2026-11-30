import { generatePath } from "react-router";
import { expect, test } from "vitest";
import { page } from "vitest/browser";

import pathsRouter from "@/router/paths.router";

import { renderPage, stubPageApi, suppliesFixtures } from "../testHarness";

const viewport = () => page.elementLocator(document.body);
const detailPath = generatePath(pathsRouter.supplyItem, { supplyId: "200" });

test("renders the supply details", async () => {
  stubPageApi(suppliesFixtures);
  await renderPage(detailPath);

  await expect.element(page.getByText("Доска для пола")).toBeInTheDocument();
  await expect(viewport()).toMatchScreenshot();
});

test("renders the supply edit form", async () => {
  stubPageApi(suppliesFixtures);
  await renderPage(detailPath);

  await page.getByRole("button", { name: "Редактировать" }).click();

  await expect.element(page.getByLabelText("Количество")).toBeInTheDocument();
  await expect(viewport()).toMatchScreenshot();
});
