import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";

import pathsRouter from "@/router/paths.router";
import { errorResponse, stubRoutes } from "@/test/apiStub.vitest";

import {
  pageRoutes,
  renderPage,
  stubPageApi,
  suppliesFixtures,
} from "../testHarness";

test("renders suppliers and opens a supplier page", async () => {
  stubPageApi(suppliesFixtures);
  const screen = await renderPage(pathsRouter.suppliers);

  await expect
    .element(screen.getByRole("heading", { name: "Поставщики" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("link", { name: "Столярный двор" }))
    .toHaveAttribute("href", "/materials/suppliers/5");
  await expect
    .element(screen.getByRole("button", { name: "Добавить поставщика" }))
    .toBeInTheDocument();
});

test("searches suppliers by name", async () => {
  stubPageApi(suppliesFixtures);
  const screen = await renderPage(pathsRouter.suppliers);

  await userEvent.type(screen.getByLabelText("Поиск"), "лесная");

  await expect
    .element(screen.getByRole("link", { name: "Лесная база" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("link", { name: "Столярный двор" }))
    .not.toBeInTheDocument();
});

test("toggles hidden suppliers and restores from a card", async () => {
  const requests = stubPageApi({
    ...suppliesFixtures,
    suppliers: [
      ...(suppliesFixtures.suppliers ?? []),
      {
        id: 7,
        name: "Скрытый поставщик",
        created_at: "2026-01-01T00:00:00.000Z",
        deleted_at: "2026-04-01T00:00:00.000Z",
      },
    ],
  });
  const screen = await renderPage(pathsRouter.suppliers);

  await expect
    .element(screen.getByText("Скрытый поставщик"))
    .not.toBeInTheDocument();
  await screen.getByRole("button", { name: "Показать скрытые" }).click();
  await expect
    .element(screen.getByText("Скрытый поставщик"))
    .toBeInTheDocument();

  await screen.getByRole("button", { name: "Восстановить" }).click();

  await expect.element(screen.getByText("Восстановлено")).toBeInTheDocument();
  expect(
    requests.some(
      (request) =>
        request.method === "POST" && request.path === "/api/supplier/restore/7",
    ),
  ).toBe(true);
});

test("shows restore failure as a toast", async () => {
  const routes = pageRoutes({
    ...suppliesFixtures,
    suppliers: [
      ...(suppliesFixtures.suppliers ?? []),
      {
        id: 7,
        name: "Скрытый поставщик",
        created_at: "2026-01-01T00:00:00.000Z",
        deleted_at: "2026-04-01T00:00:00.000Z",
      },
    ],
  });
  stubRoutes({
    ...routes,
    "/api/supplier/restore/{id}": {
      post: () => errorResponse(409, "NAME_ALREADY_EXISTS"),
    },
  });
  const screen = await renderPage(pathsRouter.suppliers);

  await screen.getByRole("button", { name: "Показать скрытые" }).click();
  await screen.getByRole("button", { name: "Восстановить" }).click();

  await expect
    .element(screen.getByText("Не удалось восстановить поставщика"))
    .toBeInTheDocument();
});

test("deletes a supplier from a card", async () => {
  const requests = stubPageApi(suppliesFixtures);
  const screen = await renderPage(pathsRouter.suppliers);

  await screen.getByRole("button", { name: "Удалить" }).nth(0).click();
  await screen.getByRole("button", { name: "Да" }).click();

  await expect.element(screen.getByText("Удалено")).toBeInTheDocument();
  expect(
    requests.some(
      (request) =>
        request.method === "DELETE" && request.path === "/api/supplier/5",
    ),
  ).toBe(true);
});

test("shows empty state with create link", async () => {
  stubPageApi({ ...suppliesFixtures, suppliers: [] });
  const screen = await renderPage(pathsRouter.suppliers);

  await expect.element(screen.getByText("Поставщиков нет")).toBeInTheDocument();
  await expect
    .element(screen.getByRole("link", { name: "Добавить поставщика" }))
    .toHaveAttribute("href", pathsRouter.supplierNew);
});

test("navigates to supply create with supplier prefilled from a card", async () => {
  stubPageApi(suppliesFixtures);
  const screen = await renderPage(pathsRouter.suppliers);

  await screen
    .getByRole("button", { name: "Добавить поставку" })
    .nth(0)
    .click();

  await expect
    .element(screen.getByRole("heading", { name: "Добавить поставку" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByLabelText("Поставщик"))
    .toHaveValue("Столярный двор");
});
