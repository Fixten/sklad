import { generatePath } from "react-router";
import { expect, test } from "vitest";

import pathsRouter from "@/router/paths.router";
import { errorResponse, stubRoutes } from "@/test/apiStub.vitest";

import {
  type Page,
  pageRoutes,
  renderPage,
  stubPageApi,
  suppliesFixtures,
} from "../testHarness";

const detailPath = (id: number) =>
  generatePath(pathsRouter.supplyItem, { supplyId: String(id) });

async function pick(screen: Page, label: string, name: string) {
  await screen.getByLabelText(label).fill(name);
  await screen.getByRole("option", { name }).click();
}

test("renders the full supply details and edit action", async () => {
  stubPageApi(suppliesFixtures);
  const screen = await renderPage(`${detailPath(200)}?variant=100`);

  await expect
    .element(screen.getByRole("heading", { name: "Доска 100x20", level: 1 }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByText("Древесина · Доска сосна · Доска 100x20"))
    .toBeInTheDocument();
  await expect.element(screen.getByText("Доска для пола")).toBeInTheDocument();
  await expect
    .element(screen.getByText("Количество: 4.5 м · Остаток: 4.5 м"))
    .toBeInTheDocument();
  await expect
    .element(screen.getByText("Цена за единицу: 100 ₽ / м"))
    .toBeInTheDocument();
  await expect
    .element(screen.getByText("Цена закупки, всего: 450 ₽"))
    .toBeInTheDocument();
  await expect
    .element(screen.getByText("Поставщик: Столярный двор"))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("link", { name: "Ссылка" }))
    .toHaveAttribute("href", "https://example.com/supplies/200");
  await expect
    .element(screen.getByText("Дата: 2026-02-01"))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("link", { name: "← Поставки" }))
    .toHaveAttribute("href", "/materials/supplies?variant=100");
  await expect
    .element(screen.getByRole("button", { name: "Редактировать" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("link", { name: "Доска 100x20" }))
    .not.toBeInTheDocument();
});

test("saves changed fields and stays on the supply page", async () => {
  const requests = stubRoutes(pageRoutes(suppliesFixtures));
  const screen = await renderPage(detailPath(200));

  await screen.getByRole("button", { name: "Редактировать" }).click();
  await screen.getByLabelText("Количество").fill("5");
  await screen.getByLabelText("Цена закупки, всего").fill("600");
  await screen.getByLabelText("Описание").fill("Исправленная доска");
  await screen.getByRole("button", { name: "Готово" }).click();

  await expect
    .element(screen.getByText("Количество: 5 м · Остаток: 5 м"))
    .toBeInTheDocument();
  await expect
    .element(screen.getByText("Цена за единицу: 120 ₽ / м"))
    .toBeInTheDocument();
  await expect
    .element(screen.getByText("Исправленная доска"))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("heading", { name: "Доска 100x20", level: 1 }))
    .toBeInTheDocument();

  const request = requests.find((row) => row.method === "PATCH");
  expect(request?.body).toEqual({
    material_variant_id: 100,
    quantity: 5,
    purchase_price: 600,
    supplier_id: 5,
    description: "Исправленная доска",
    url: "https://example.com/supplies/200",
  });
});

test("cancels editing and discards changes", async () => {
  const requests = stubRoutes(pageRoutes(suppliesFixtures));
  const screen = await renderPage(detailPath(200));

  await screen.getByRole("button", { name: "Редактировать" }).click();
  await screen.getByLabelText("Количество").fill("9");
  await screen.getByLabelText("Описание").fill("Не сохранять");
  await screen.getByRole("button", { name: "Отмена" }).click();

  await expect
    .element(screen.getByText("Количество: 4.5 м · Остаток: 4.5 м"))
    .toBeInTheDocument();
  await expect.element(screen.getByText("Доска для пола")).toBeInTheDocument();
  await expect
    .element(screen.getByText("Не сохранять"))
    .not.toBeInTheDocument();
  expect(requests.some((row) => row.method === "PATCH")).toBe(false);
});

test("ignores cancel while saving and returns to view after the patch", async () => {
  let resolvePatch: () => void = () => undefined;
  const pendingPatch = new Promise<void>((resolve) => {
    resolvePatch = resolve;
  });
  const routes = pageRoutes(suppliesFixtures);
  const requests = stubRoutes({
    ...routes,
    "/api/supply/{id}": {
      ...routes["/api/supply/{id}"],
      patch: async (request) => {
        await pendingPatch;
        return routes["/api/supply/{id}"].patch(request);
      },
    },
  });
  const screen = await renderPage(detailPath(200));

  await screen.getByRole("button", { name: "Редактировать" }).click();
  await screen.getByLabelText("Количество").fill("5");
  await screen.getByRole("button", { name: "Готово" }).click();
  await expect
    .element(screen.getByRole("button", { name: "Сохраняем…" }))
    .toBeInTheDocument();

  await screen.getByRole("button", { name: "Отмена" }).click();
  await expect.element(screen.getByLabelText("Количество")).toHaveValue(5);

  resolvePatch();

  await expect
    .element(screen.getByText("Количество: 5 м · Остаток: 5 м"))
    .toBeInTheDocument();
  expect(requests.find((row) => row.method === "PATCH")?.body).toMatchObject({
    quantity: 5,
  });
});

test("retargets the supply, updates its unit and shows the moved indication", async () => {
  const requests = stubRoutes(pageRoutes(suppliesFixtures));
  const screen = await renderPage(detailPath(200));

  await screen.getByRole("button", { name: "Редактировать" }).click();
  await pick(screen, "Вариант", "Саморез 35");
  await screen.getByLabelText("Количество").fill("5");

  await expect
    .element(screen.getByRole("combobox", { name: /Единица/ }))
    .toBeDisabled();
  await expect
    .element(screen.getByText("штука", { exact: false }))
    .toBeInTheDocument();

  await screen.getByRole("button", { name: "Готово" }).click();

  await expect
    .element(screen.getByText("Поставка перенесена в «Саморез 35»"))
    .toBeInTheDocument();
  await expect
    .element(screen.getByText("Количество: 5 шт · Остаток: 5 шт"))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("heading", { name: "Саморез 35", level: 1 }))
    .toBeInTheDocument();

  const request = requests.find((row) => row.method === "PATCH");
  expect(request?.body).toMatchObject({ material_variant_id: 101 });
});

test("clears supplier, description and url with empty API values", async () => {
  const requests = stubRoutes(pageRoutes(suppliesFixtures));
  const screen = await renderPage(detailPath(200));

  await screen.getByRole("button", { name: "Редактировать" }).click();
  const supplier = screen.getByLabelText("Поставщик");
  await supplier.fill("");
  await expect.element(supplier).toHaveValue("");
  await screen.getByLabelText("Описание").fill("");
  await screen.getByLabelText("Ссылка").fill("");
  await screen.getByRole("button", { name: "Готово" }).click();

  await expect
    .element(screen.getByText("Поставщик: Столярный двор"))
    .not.toBeInTheDocument();
  const request = requests.find((row) => row.method === "PATCH");
  expect(request?.body).toEqual({
    material_variant_id: 100,
    quantity: 4.5,
    purchase_price: 450,
    supplier_id: null,
    description: "",
    url: "",
  });
});

test("shows an api error inline and preserves the entered values", async () => {
  const routes = pageRoutes(suppliesFixtures);
  const requests = stubRoutes({
    ...routes,
    "/api/supply/{id}": {
      get: routes["/api/supply/{id}"].get,
      patch: () => errorResponse(409, "Количество меньше уже израсходованного"),
    },
  });
  const screen = await renderPage(detailPath(200));

  await screen.getByRole("button", { name: "Редактировать" }).click();
  await screen.getByLabelText("Количество").fill("1");
  await screen.getByLabelText("Описание").fill("Сохранить значение");
  await screen.getByRole("button", { name: "Готово" }).click();

  await expect
    .element(screen.getByText("Количество меньше уже израсходованного"))
    .toBeInTheDocument();
  await expect.element(screen.getByLabelText("Количество")).toHaveValue(1);
  await expect
    .element(screen.getByLabelText("Описание"))
    .toHaveValue("Сохранить значение");
  expect(requests.some((row) => row.method === "PATCH")).toBe(true);
});

test("shows a hidden supply without an edit action", async () => {
  stubPageApi({
    ...suppliesFixtures,
    supplies: (suppliesFixtures.supplies ?? []).map((supply) =>
      supply.id === 200
        ? { ...supply, deleted_at: "2026-04-01T00:00:00.000Z" }
        : supply,
    ),
  });
  const screen = await renderPage(detailPath(200));

  await expect.element(screen.getByText("Скрыто")).toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Редактировать" }))
    .not.toBeInTheDocument();
});

test("shows a page error when required supply context fails to load", async () => {
  const routes = pageRoutes(suppliesFixtures);
  stubRoutes({
    ...routes,
    "/api/material-variant": {
      get: () => errorResponse(400, "Не удалось загрузить варианты"),
    },
  });
  const screen = await renderPage(detailPath(200));

  await expect
    .element(
      screen.getByRole("heading", { name: "Не удалось загрузить поставку" }),
    )
    .toBeInTheDocument();
  await expect
    .element(screen.getByText("Доска для пола"))
    .not.toBeInTheDocument();
});

test("shows a not-found message for a missing supply", async () => {
  stubPageApi(suppliesFixtures);
  const screen = await renderPage(detailPath(999));

  await expect
    .element(screen.getByRole("heading", { name: "Поставка не найдена" }))
    .toBeInTheDocument();
});
