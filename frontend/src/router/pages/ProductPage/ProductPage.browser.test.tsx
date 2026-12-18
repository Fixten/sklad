import { expect, test } from "vitest";

import pathsRouter from "@/router/paths.router";
import { errorResponse, stubRoutes } from "@/test/apiStub.vitest";

import { productItem } from "./catalogFixtures";
import ProductCardPage from "./ProductCardPage";
import {
  catalogFixtures,
  pageRoutes,
  renderPage,
  stubPageApi,
} from "./testHarness";

import ProductPage from "./index";

test("renders products list with command palette action", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage(<ProductPage />, pathsRouter.products);

  await expect
    .element(screen.getByRole("heading", { name: "Изделия" }))
    .toBeInTheDocument();
  await screen.getByPlaceholder("Начать работу").click();
  await expect
    .element(screen.getByRole("option", { name: "Добавить изделие" }))
    .toBeInTheDocument();
});

test("shows loading state while catalog loads", async () => {
  const pending = () => new Promise<never>(() => undefined);
  stubRoutes({
    "/api/product/templates": { get: pending },
    "/api/product/items": { get: pending },
    "/api/material": { get: pending },
    "/api/material-type": { get: pending },
    "/api/material-variant": { get: pending },
  });
  const screen = await renderPage(<ProductPage />, pathsRouter.products);

  await expect.element(screen.getByText("Загрузка…")).toBeInTheDocument();
});

test("shows error state when catalog fails to load", async () => {
  stubRoutes({
    "/api/product/templates": { get: () => errorResponse(400, "fail") },
    "/api/product/items": { get: () => [] },
    "/api/material": { get: () => [] },
    "/api/material-type": { get: () => [] },
    "/api/material-variant": { get: () => [] },
  });
  const screen = await renderPage(<ProductPage />, pathsRouter.products);

  const list = screen.getByTestId("product-catalog-list");
  await expect
    .element(list.getByText("Не удалось загрузить данные"))
    .toBeInTheDocument();
  await expect
    .element(screen.getByText("Изделий пока нет"))
    .not.toBeInTheDocument();
  await expect
    .element(screen.getByText("Ничего не найдено"))
    .not.toBeInTheDocument();
});

test("renders empty state", async () => {
  stubPageApi({ ...catalogFixtures, templates: [] });
  const screen = await renderPage(<ProductPage />, pathsRouter.products);

  await expect
    .element(screen.getByText("Изделий пока нет"))
    .toBeInTheDocument();
  await screen.getByRole("button", { name: "Добавить изделие" }).click();
  await expect
    .poll(() => screen.router.state.location.pathname)
    .toBe(pathsRouter.productNew);
});

test("renders product cards with summary, hours and stock", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage(<ProductPage />, pathsRouter.products);

  await expect.element(screen.getByText("Табурет")).toBeInTheDocument();
  await expect
    .element(screen.getByRole("link", { name: "Табурет" }))
    .toHaveAttribute("href", "/products/1");
  await expect.element(screen.getByText("Простой табурет")).toBeInTheDocument();
  await expect
    .element(screen.getByText("Доска 100x20, Саморез 35"))
    .toBeInTheDocument();
  await expect
    .element(screen.getByText("Ожидаемые часы").first())
    .toBeInTheDocument();
  await expect.element(screen.getByText("2.5").first()).toBeInTheDocument();
  await expect.element(screen.getByText("В наличии: 2")).toBeInTheDocument();

  await expect.element(screen.getByText("Полка")).toBeInTheDocument();
  await expect
    .element(screen.getByText("не указано").first())
    .toBeInTheDocument();
  await expect.element(screen.getByText("В наличии: 0")).toBeInTheDocument();
});

test("duplicates a product from its card", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage(<ProductPage />, pathsRouter.products);

  await screen.getByRole("button", { name: "Дублировать" }).first().click();

  await expect
    .poll(() => screen.router.state.location.pathname)
    .toBe(pathsRouter.productNew);
  const state = screen.router.state.location.state as
    { duplicateFrom?: { id: number } } | undefined;
  expect(state?.duplicateFrom?.id).toBe(1);
});

test("card material summary shows first 3 and remainder", async () => {
  stubPageApi({
    ...catalogFixtures,
    templates: [
      {
        id: 3,
        name: "Стенд",
        description: null,
        production_instructions: null,
        drawing_description: null,
        expected_production_work_hours: 1,
        development_work_hours: null,
        materials: [
          { material_variant_id: 100, quantity: 1 },
          { material_variant_id: 101, quantity: 1 },
          { material_variant_id: 102, quantity: 1 },
          { material_variant_id: 100, quantity: 2 },
        ].slice(0, 4),
        created_at: "2026-01-01T00:00:00.000Z",
      },
    ],
  });
  const screen = await renderPage(<ProductPage />, pathsRouter.products);

  await expect
    .element(
      screen.getByText("Доска 100x20, Саморез 35, Скрытый вариант и ещё 1"),
    )
    .toBeInTheDocument();
});

test("search filters by template and joined child names", async () => {
  stubPageApi({
    ...catalogFixtures,
    templates: [
      ...catalogFixtures.templates,
      {
        id: 3,
        name: "Ящик",
        description: null,
        production_instructions: null,
        drawing_description: null,
        expected_production_work_hours: 1,
        development_work_hours: null,
        materials: [
          { material_variant_id: 100, quantity: 1 },
          { material_variant_id: 101, quantity: 1 },
          { material_variant_id: 102, quantity: 1 },
          { material_variant_id: 101, quantity: 2 },
        ],
        created_at: "2026-01-01T00:00:00.000Z",
      },
    ],
  });
  const screen = await renderPage(<ProductPage />, pathsRouter.products);

  await screen.getByLabelText("Поиск").fill("Табурет");
  await expect.element(screen.getByText("Табурет")).toBeInTheDocument();
  await expect.element(screen.getByText("Полка")).not.toBeInTheDocument();

  await screen.getByLabelText("Поиск").fill("Саморез");
  await expect.element(screen.getByText("Табурет")).toBeInTheDocument();
  await expect.element(screen.getByText("Ящик")).toBeInTheDocument();
  await expect.element(screen.getByText("Полка")).not.toBeInTheDocument();

  await screen.getByLabelText("Поиск").fill("Металл");
  await expect.element(screen.getByText("Табурет")).toBeInTheDocument();
  await expect.element(screen.getByText("Полка")).not.toBeInTheDocument();

  await screen.getByLabelText("Поиск").fill("Настенная");
  await expect.element(screen.getByText("Полка")).toBeInTheDocument();
  await expect.element(screen.getByText("Табурет")).not.toBeInTheDocument();

  await screen.getByLabelText("Поиск").fill("Доска сосна");
  await expect.element(screen.getByText("Табурет")).toBeInTheDocument();
  await expect.element(screen.getByText("Полка")).not.toBeInTheDocument();
});

test("search shows empty result message", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage(<ProductPage />, pathsRouter.products);

  await screen.getByLabelText("Поиск").fill("нет такого");
  await expect
    .element(screen.getByText("Ничего не найдено"))
    .toBeInTheDocument();
});

test("product page shows stock, hours and recipe rows", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage(
    <ProductCardPage />,
    pathsRouter.product,
    `${pathsRouter.products}/1`,
  );

  await expect
    .element(screen.getByRole("heading", { name: "Табурет" }))
    .toBeInTheDocument();
  await expect.element(screen.getByText("В наличии: 2")).toBeInTheDocument();
  await expect.element(screen.getByText("Простой табурет")).toBeInTheDocument();
  await expect
    .element(screen.getByText("Собрать по инструкции"))
    .toBeInTheDocument();
  await expect.element(screen.getByText("Чертёж 1")).toBeInTheDocument();
  await expect.element(screen.getByText("2.5")).toBeInTheDocument();
  await expect
    .element(screen.getByText(/Часы разработки информационные/))
    .toBeInTheDocument();
  await expect.element(screen.getByText("Доска 100x20")).toBeInTheDocument();
  await expect.element(screen.getByText("Доска сосна")).toBeInTheDocument();
  await expect.element(screen.getByText("2 м")).toBeInTheDocument();
  await expect.element(screen.getByText("Саморез 35")).toBeInTheDocument();
  await expect.element(screen.getByText("Болт")).toBeInTheDocument();
  await expect.element(screen.getByText("4 шт")).toBeInTheDocument();
});

test("product page lists units newest first with origin, status and cost", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage(
    <ProductCardPage />,
    pathsRouter.product,
    `${pathsRouter.products}/1`,
  );

  await expect.element(screen.getByText("30 ₽")).toBeInTheDocument();
  await expect
    .element(screen.getByText("Произведён").first())
    .toBeInTheDocument();
  await expect.element(screen.getByText("Существующий")).toBeInTheDocument();
  await expect
    .element(screen.getByText("In stock").first())
    .toBeInTheDocument();
  expect(
    screen
      .getByTestId("unit-date")
      .elements()
      .map((element) => element.textContent),
  ).toEqual(["2026-01-05", "2026-01-03", "2026-01-01"]);
  await expect
    .element(screen.getByRole("link", { name: /2026-01-05/ }))
    .toHaveAttribute("href", `${pathsRouter.products}/units/1`);
});

test("product page opens the unit form from the make action", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage(
    <ProductCardPage />,
    pathsRouter.product,
    `${pathsRouter.products}/1`,
  );

  await expect
    .element(screen.getByRole("button", { name: "Сделать" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("link", { name: "Добавить существующее" }))
    .not.toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Редактировать" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Дублировать" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Удалить" }))
    .toBeInTheDocument();

  await screen.getByRole("button", { name: "Сделать" }).click();
  await expect
    .poll(() => screen.router.state.location.pathname)
    .toBe(`${pathsRouter.products}/new/1`);
});

test("product page shows absent hours and no materials or units", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage(
    <ProductCardPage />,
    pathsRouter.product,
    `${pathsRouter.products}/2`,
  );

  await expect
    .element(screen.getByRole("heading", { name: "Полка" }))
    .toBeInTheDocument();
  await expect.element(screen.getByText("В наличии: 0")).toBeInTheDocument();
  const notSpecified = screen.getByText("не указано");
  await expect.element(notSpecified.first()).toBeInTheDocument();
  await expect
    .element(screen.getByText("Материалы не добавлены"))
    .toBeInTheDocument();
  await expect
    .element(screen.getByText("Экземпляров пока нет"))
    .toBeInTheDocument();
});

test("product page shows deleted variant by name", async () => {
  stubPageApi({
    ...catalogFixtures,
    templates: [
      {
        id: 4,
        name: "Стул",
        description: null,
        production_instructions: null,
        drawing_description: null,
        expected_production_work_hours: 1,
        development_work_hours: null,
        materials: [{ material_variant_id: 102, quantity: 2 }],
        created_at: "2026-01-01T00:00:00.000Z",
      },
    ],
  });
  const screen = await renderPage(
    <ProductCardPage />,
    pathsRouter.product,
    `${pathsRouter.products}/4`,
  );

  await expect
    .element(screen.getByText("Скрытый вариант (Скрыто)"))
    .toBeInTheDocument();
  await expect.element(screen.getByText("2 шт")).toBeInTheDocument();
});

test("unknown product shows not found", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage(
    <ProductCardPage />,
    pathsRouter.product,
    `${pathsRouter.products}/999`,
  );

  await expect
    .element(screen.getByRole("heading", { name: "Запись не найдена" }))
    .toBeInTheDocument();
});

test("product page shows a load error when units fail to load", async () => {
  const routes = pageRoutes(catalogFixtures);
  stubRoutes({
    ...routes,
    "/api/product/items": { get: () => errorResponse(400, "fail") },
  });
  const screen = await renderPage(
    <ProductCardPage />,
    pathsRouter.product,
    `${pathsRouter.products}/1`,
  );

  await expect
    .element(screen.getByTestId("product-page-error"))
    .toHaveTextContent("Не удалось загрузить данные");
  await expect
    .element(screen.getByTestId("product-units"))
    .not.toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Удалить" }))
    .not.toBeInTheDocument();
});

test("deletes product from its page and returns to the list", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage(
    <ProductCardPage />,
    pathsRouter.product,
    `${pathsRouter.products}/2`,
  );

  await screen.getByRole("button", { name: "Удалить" }).click();
  await expect
    .element(screen.getByText(/удалено навсегда/))
    .toBeInTheDocument();
  await screen.getByRole("button", { name: "Да" }).click();

  await expect.element(screen.getByText("Удалено")).toBeInTheDocument();
  await expect
    .poll(() => screen.router.state.location.pathname)
    .toBe(pathsRouter.products);
});

test("deletes product from card and shows removed toast", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage(<ProductPage />, pathsRouter.products);

  await screen.getByRole("button", { name: "Удалить" }).first().click();
  await expect.element(screen.getByText("Удалить?")).toBeInTheDocument();
  await expect
    .element(screen.getByText(/перемещено в архив/))
    .toBeInTheDocument();
  await screen.getByRole("button", { name: "Да" }).click();

  await expect.element(screen.getByText("Удалено")).toBeInTheDocument();
  await expect.element(screen.getByText("Табурет")).not.toBeInTheDocument();
});

test("delete confirmation for a product without units explains permanent removal", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage(<ProductPage />, pathsRouter.products);

  await screen.getByRole("button", { name: "Удалить" }).nth(1).click();

  await expect
    .element(screen.getByText(/удалено навсегда/))
    .toBeInTheDocument();
  await expect.element(screen.getByText("Полка")).toBeInTheDocument();
});

test("archives referenced product from card and shows removed toast", async () => {
  stubPageApi({ ...catalogFixtures, referencedTemplateIds: [1] });
  const screen = await renderPage(<ProductPage />, pathsRouter.products);

  await screen.getByRole("button", { name: "Удалить" }).first().click();
  await screen.getByRole("button", { name: "Да" }).click();

  await expect.element(screen.getByText("Удалено")).toBeInTheDocument();
  await expect.element(screen.getByText("Табурет")).not.toBeInTheDocument();

  await screen.getByRole("button", { name: "Показать архивные" }).click();
  await expect.element(screen.getByText("Табурет")).toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Восстановить" }))
    .toBeInTheDocument();
});

test("reveals archived products and restores from card", async () => {
  stubPageApi({
    ...catalogFixtures,
    templates: [
      ...catalogFixtures.templates,
      {
        id: 3,
        name: "Архивный стенд",
        description: null,
        production_instructions: null,
        drawing_description: null,
        expected_production_work_hours: null,
        development_work_hours: null,
        materials: [],
        created_at: "2026-01-01T00:00:00.000Z",
        deleted_at: "2026-01-02T00:00:00.000Z",
      },
    ],
  });
  const screen = await renderPage(<ProductPage />, pathsRouter.products);

  await expect
    .element(screen.getByText("Архивный стенд"))
    .not.toBeInTheDocument();
  await screen.getByRole("button", { name: "Показать архивные" }).click();
  await expect
    .element(screen.getByRole("button", { name: "Скрыть архивные" }))
    .toBeInTheDocument();
  await expect.element(screen.getByText("Архивный стенд")).toBeInTheDocument();
  await expect.element(screen.getByText("Табурет")).toBeInTheDocument();
  await expect.element(screen.getByText("Архив").first()).toBeInTheDocument();

  await screen.getByRole("button", { name: "Восстановить" }).click();
  await expect.element(screen.getByText("Восстановлено")).toBeInTheDocument();
});

test("hidden product page offers rename and restore only and keeps units readable", async () => {
  stubPageApi({
    ...catalogFixtures,
    templates: [
      {
        id: 3,
        name: "Архивный стенд",
        description: "Описание",
        production_instructions: null,
        drawing_description: null,
        expected_production_work_hours: 1,
        development_work_hours: null,
        materials: [{ material_variant_id: 100, quantity: 2 }],
        created_at: "2026-01-01T00:00:00.000Z",
        deleted_at: "2026-01-02T00:00:00.000Z",
      },
    ],
    items: [productItem(5, 3, "In stock", "2026-02-01T12:00:00.000Z")],
  });
  const screen = await renderPage(
    <ProductCardPage />,
    pathsRouter.product,
    `${pathsRouter.products}/3`,
  );

  await expect
    .element(screen.getByRole("heading", { name: "Архивный стенд" }))
    .toBeInTheDocument();
  await expect.element(screen.getByText("Архив")).toBeInTheDocument();
  await expect.element(screen.getByText("2026-02-01")).toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Переименовать" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Восстановить" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Редактировать" }))
    .not.toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Сделать" }))
    .not.toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Дублировать" }))
    .not.toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Удалить" }))
    .not.toBeInTheDocument();

  await screen.getByRole("button", { name: "Восстановить" }).click();
  await expect.element(screen.getByText("Восстановлено")).toBeInTheDocument();
});

test("renames hidden template with name-only save", async () => {
  const requests = stubPageApi({
    ...catalogFixtures,
    templates: [
      {
        id: 3,
        name: "Архивный стенд",
        description: "Описание",
        production_instructions: null,
        drawing_description: null,
        expected_production_work_hours: 1,
        development_work_hours: null,
        materials: [{ material_variant_id: 100, quantity: 2 }],
        created_at: "2026-01-01T00:00:00.000Z",
        deleted_at: "2026-01-02T00:00:00.000Z",
      },
    ],
  });
  const screen = await renderPage(
    <ProductCardPage />,
    pathsRouter.product,
    `${pathsRouter.products}/3`,
  );

  await screen.getByRole("button", { name: "Переименовать" }).click();
  await expect
    .element(screen.getByLabelText("Название"))
    .toHaveValue("Архивный стенд");
  await expect
    .element(screen.getByLabelText("Описание"))
    .not.toBeInTheDocument();
  await screen.getByLabelText("Название").fill("Новое имя");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(screen.getByText("Изделие сохранено"))
    .toBeInTheDocument();
  const patch = requests.find(
    (request) =>
      request.method === "PATCH" && request.path === "/api/product/templates/3",
  );
  expect(patch?.body).toEqual({ name: "Новое имя" });
});

test("restore failure shows toast", async () => {
  stubRoutes({
    ...pageRoutes({
      ...catalogFixtures,
      templates: [
        {
          id: 1,
          name: "Табурет",
          description: "Простой табурет",
          production_instructions: "Собрать по инструкции",
          drawing_description: "Чертёж 1",
          expected_production_work_hours: 2.5,
          development_work_hours: 1,
          materials: [
            { material_variant_id: 100, quantity: 2 },
            { material_variant_id: 101, quantity: 4 },
          ],
          created_at: "2026-01-01T00:00:00.000Z",
          deleted_at: "2026-01-02T00:00:00.000Z",
        },
        {
          id: 2,
          name: "Полка",
          description: "Настенная полка",
          production_instructions: null,
          drawing_description: null,
          expected_production_work_hours: null,
          development_work_hours: null,
          materials: [],
          created_at: "2026-01-01T00:00:00.000Z",
        },
      ],
    }),
    "/api/product/templates/restore/{id}": {
      post: () => errorResponse(500, "fail"),
    },
  });
  const screen = await renderPage(<ProductPage />, pathsRouter.products);

  await screen.getByRole("button", { name: "Показать архивные" }).click();
  await screen.getByRole("button", { name: "Восстановить" }).click();

  await expect
    .element(screen.getByText("Не удалось восстановить изделие"))
    .toBeInTheDocument();
});

test("delete failure shows toast", async () => {
  const routes = pageRoutes(catalogFixtures);
  stubRoutes({
    ...routes,
    "/api/product/templates/{id}": {
      ...routes["/api/product/templates/{id}"],
      delete: () => errorResponse(500, "fail"),
    },
  });
  const screen = await renderPage(<ProductPage />, pathsRouter.products);

  await screen.getByRole("button", { name: "Удалить" }).first().click();
  await screen.getByRole("button", { name: "Да" }).click();

  await expect
    .element(screen.getByText("Не удалось удалить изделие"))
    .toBeInTheDocument();
});
