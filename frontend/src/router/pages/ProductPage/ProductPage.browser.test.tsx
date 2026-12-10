import { generatePath } from "react-router";
import { expect, test } from "vitest";

import pathsRouter from "@/router/paths.router";
import { errorResponse, stubRoutes } from "@/test/apiStub.vitest";

import {
  pageRoutes,
  productFixtures,
  renderPage,
  stubPageApi,
} from "./testHarness";

test("lists recorded items by template name", async () => {
  stubPageApi(productFixtures);
  const screen = await renderPage();

  await expect
    .element(screen.getByRole("link", { name: "Табурет" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("link", { name: "Полка" }))
    .toBeInTheDocument();
});

test("shows the produced item's cost", async () => {
  stubPageApi(productFixtures);
  const screen = await renderPage();

  await expect
    .element(screen.getByText("Стоимость: 130 ₽"))
    .toBeInTheDocument();
});

test("shows no calculated cost for a recorded existing item", async () => {
  stubPageApi(productFixtures);
  const screen = await renderPage();

  await expect
    .element(screen.getByText("Стоимость не рассчитана"))
    .toBeInTheDocument();
});

test("shows empty state when no items are recorded", async () => {
  stubPageApi({ ...productFixtures, items: [] });
  const screen = await renderPage();

  await expect
    .element(screen.getByText("Изделий пока нет"))
    .toBeInTheDocument();
});

test("offers adding a template from the command palette", async () => {
  stubPageApi(productFixtures);
  const screen = await renderPage();

  await screen.getByPlaceholder("Начать работу").click();

  await expect
    .element(screen.getByRole("option", { name: "Добавить шаблон" }))
    .toBeInTheDocument();
});

test("shows loading state while items load", async () => {
  stubRoutes({
    ...pageRoutes(productFixtures),
    "/api/product/items": {
      get: () => new Promise<never>(() => undefined),
    },
  });
  const screen = await renderPage();

  await expect.element(screen.getByText("Загрузка...")).toBeInTheDocument();
});

test("shows error state when items fail to load", async () => {
  stubRoutes({
    ...pageRoutes(productFixtures),
    "/api/product/items": { get: () => errorResponse(400, "fail") },
  });
  const screen = await renderPage();

  await expect
    .element(screen.getByText("Не удалось загрузить данные"))
    .toBeInTheDocument();
});

test("item card links to the item page", async () => {
  stubPageApi(productFixtures);
  const screen = await renderPage();

  await expect
    .element(screen.getByRole("link", { name: "Табурет" }))
    .toHaveAttribute(
      "href",
      generatePath(pathsRouter.productItem, { id: "1" }),
    );
});

test("list card delete sends DELETE for the item", async () => {
  const requests = stubRoutes(pageRoutes(productFixtures));
  const screen = await renderPage(requests);

  await screen.getByRole("button", { name: "Удалить" }).first().click();
  await screen.getByRole("button", { name: "Да" }).click();

  await expect
    .poll(() =>
      requests.some(
        (row) => row.method === "DELETE" && row.path === "/api/product/items/1",
      ),
    )
    .toBe(true);
});
