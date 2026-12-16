import { expect, test } from "vitest";

import pathsRouter from "@/router/paths.router";
import { errorResponse, stubRoutes } from "@/test/apiStub.vitest";

import { recordExistingItem } from "./detailFixtures";
import {
  detailRoutes,
  renderDetailPage,
  stubDetailPageApi,
} from "./testHarness";

test("shows the calculated cost breakdown for a produced item", async () => {
  stubDetailPageApi();
  const screen = await renderDetailPage();

  await expect
    .element(screen.getByText("Стоимость материалов: 10 ₽"))
    .toBeInTheDocument();
  await expect
    .element(screen.getByText("Стоимость работы: 20 ₽"))
    .toBeInTheDocument();
  await expect
    .element(screen.getByText("Дополнительные расходы: 100 ₽"))
    .toBeInTheDocument();
  await expect.element(screen.getByText("Итого: 130 ₽")).toBeInTheDocument();
});

test("shows no calculated cost for a recorded existing item", async () => {
  stubDetailPageApi({ item: recordExistingItem });
  const screen = await renderDetailPage(2);

  await expect
    .element(screen.getByText("Стоимость не рассчитана"))
    .toBeInTheDocument();
  await expect.element(screen.getByText("Итого: 0 ₽")).not.toBeInTheDocument();
});

test("shows not found for an unknown item", async () => {
  stubRoutes({
    ...detailRoutes(),
    "/api/product/items/{id}": {
      get: () => errorResponse(404, "ITEM_NOT_FOUND"),
    },
  });
  const screen = await renderDetailPage(999);

  await expect
    .element(screen.getByRole("heading", { name: "Запись не найдена" }))
    .toBeInTheDocument();
});

test("produce edit posts the changed material quantity", async () => {
  const requests = stubDetailPageApi();
  const screen = await renderDetailPage(1, requests);

  await screen.getByRole("button", { name: "Редактировать" }).click();
  await screen.getByLabelText("Количество").fill("3");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .poll(() =>
      requests.some(
        (row) => row.method === "PATCH" && row.path === "/api/product/items/1",
      ),
    )
    .toBe(true);
  const request = requests.find((row) => row.method === "PATCH");
  expect(request?.body).toEqual({
    materials: [
      { material_variant_id: 100, actual_quantity: 3, supply_ids: [200] },
    ],
  });
});

test("record-existing edit posts no supply fields", async () => {
  const requests = stubRoutes(detailRoutes({ item: recordExistingItem }));
  const screen = await renderDetailPage(2, requests);

  await screen.getByRole("button", { name: "Редактировать" }).click();
  await screen.getByLabelText("Фактические часы производства").fill("4");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .poll(() => requests.some((row) => row.method === "PATCH"))
    .toBe(true);
  expect(requests.find((row) => row.method === "PATCH")?.body).toEqual({
    actual_production_work_hours: 4,
  });
});

test("shows a patch failure inline and keeps the entered quantity", async () => {
  const routes = detailRoutes();
  const requests = stubRoutes({
    ...routes,
    "/api/product/items/{id}": {
      ...routes["/api/product/items/{id}"],
      patch: () => errorResponse(409, "SUPPLY_NOT_SELECTABLE"),
    },
  });
  const screen = await renderDetailPage(1, requests);

  await screen.getByRole("button", { name: "Редактировать" }).click();
  await screen.getByLabelText("Количество").fill("3");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(screen.getByText("SUPPLY_NOT_SELECTABLE"))
    .toBeInTheDocument();
  await expect.element(screen.getByLabelText("Количество")).toHaveValue("3");
});

test("cancelling delete confirmation leaves the item unchanged", async () => {
  const requests = stubDetailPageApi();
  const screen = await renderDetailPage(1, requests);

  await screen.getByRole("button", { name: "Удалить" }).click();
  await screen.getByRole("button", { name: "Отмена" }).click();

  expect(requests.some((row) => row.method === "DELETE")).toBe(false);
  await expect
    .element(screen.getByText("Стоимость материалов: 10 ₽"))
    .toBeInTheDocument();
});

test("delete failure keeps the item on its page", async () => {
  const routes = detailRoutes();
  const requests = stubRoutes({
    ...routes,
    "/api/product/items/{id}": {
      ...routes["/api/product/items/{id}"],
      delete: () => errorResponse(500, "boom"),
    },
  });
  const screen = await renderDetailPage(1, requests);

  await screen.getByRole("button", { name: "Удалить" }).click();
  await screen.getByRole("button", { name: "Да" }).click();

  await expect
    .element(screen.getByText("Не удалось удалить изделие"))
    .toBeInTheDocument();
  expect(screen.router.state.location.pathname).not.toBe(pathsRouter.products);
});

test("confirmed delete sends DELETE and returns to the product list", async () => {
  const requests = stubDetailPageApi();
  const screen = await renderDetailPage(1, requests);

  await screen.getByRole("button", { name: "Удалить" }).click();
  await screen.getByRole("button", { name: "Да" }).click();

  await expect
    .poll(() => screen.router.state.location.pathname)
    .toBe(pathsRouter.products);
  expect(
    requests.some(
      (row) => row.method === "DELETE" && row.path === "/api/product/items/1",
    ),
  ).toBe(true);
});
