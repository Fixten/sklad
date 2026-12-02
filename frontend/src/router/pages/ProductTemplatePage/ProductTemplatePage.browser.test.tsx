import { afterEach, expect, test } from "vitest";

import pathsRouter from "@/router/paths.router";
import { errorResponse, stubRoutes } from "@/test/apiStub.vitest";

import { catalogFixtures, renderPage, stubPageApi } from "./testHarness";

afterEach(() => {
  // stubs are reset by browser setup
});

test("renders templates list with command palette action", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage();

  await expect
    .element(screen.getByRole("heading", { name: "Шаблоны изделий" }))
    .toBeInTheDocument();
  await screen.getByPlaceholder("Начать работу").click();
  await expect
    .element(screen.getByRole("option", { name: "Добавить шаблон" }))
    .toBeInTheDocument();
});

test("shows loading state while catalog loads", async () => {
  const pending = () => new Promise<never>(() => undefined);
  stubRoutes({
    "/api/product-template": { get: pending },
    "/api/material": { get: pending },
    "/api/material-type": { get: pending },
    "/api/material-variant": { get: pending },
  });
  const screen = await renderPage();

  await expect.element(screen.getByText("Загрузка...")).toBeInTheDocument();
});

test("shows error state when catalog fails to load", async () => {
  stubRoutes({
    "/api/product-template": { get: () => errorResponse(400, "fail") },
    "/api/material": { get: () => [] },
    "/api/material-type": { get: () => [] },
    "/api/material-variant": { get: () => [] },
  });
  const screen = await renderPage();

  const list = screen.getByTestId("template-catalog-list");
  await expect
    .element(list.getByText("Не удалось загрузить данные"))
    .toBeInTheDocument();
  await expect
    .element(screen.getByText("Шаблонов пока нет"))
    .not.toBeInTheDocument();
  await expect
    .element(screen.getByText("Ничего не найдено"))
    .not.toBeInTheDocument();
});

test("renders empty state", async () => {
  stubPageApi({ ...catalogFixtures, templates: [] });
  const screen = await renderPage();

  await expect
    .element(screen.getByText("Шаблонов пока нет"))
    .toBeInTheDocument();
});

test("renders template cards with summary and hours", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage();

  await expect.element(screen.getByText("Табурет")).toBeInTheDocument();
  await expect.element(screen.getByText("Простой табурет")).toBeInTheDocument();
  await expect
    .element(screen.getByText("Доска 100x20, Саморез 35"))
    .toBeInTheDocument();
  await expect
    .element(screen.getByText("Ожидаемые часы: 2.5"))
    .toBeInTheDocument();

  await expect.element(screen.getByText("Полка")).toBeInTheDocument();
  await expect
    .element(screen.getByText("Ожидаемые часы: не указано"))
    .toBeInTheDocument();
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
  const screen = await renderPage();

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
  const screen = await renderPage();

  await screen.getByLabelText("Поиск").fill("Саморез");
  await expect.element(screen.getByText("Табурет")).toBeInTheDocument();
  await expect.element(screen.getByText("Ящик")).toBeInTheDocument();
  await expect.element(screen.getByText("Полка")).not.toBeInTheDocument();

  await screen.getByLabelText("Поиск").fill("Металл");
  await expect.element(screen.getByText("Табурет")).toBeInTheDocument();
  await expect.element(screen.getByText("Полка")).not.toBeInTheDocument();
});

test("search shows empty result message", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage();

  await screen.getByLabelText("Поиск").fill("нет такого");
  await expect
    .element(screen.getByText("Ничего не найдено"))
    .toBeInTheDocument();
});

test("template page shows all fields and materials", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage(`${pathsRouter.products}/template/1`);

  await expect
    .element(screen.getByRole("heading", { name: "Табурет" }))
    .toBeInTheDocument();
  await expect.element(screen.getByText("Простой табурет")).toBeInTheDocument();
  await expect
    .element(screen.getByText("Собрать по инструкции"))
    .toBeInTheDocument();
  await expect.element(screen.getByText("Чертёж 1")).toBeInTheDocument();
  await expect.element(screen.getByText("2.5")).toBeInTheDocument();
  await expect.element(screen.getByText("1")).toBeInTheDocument();
  await expect
    .element(screen.getByText("Доска 100x20 (Доска сосна)"))
    .toBeInTheDocument();
  await expect.element(screen.getByText("2 м")).toBeInTheDocument();
  await expect
    .element(screen.getByText("Саморез 35 (Болт)"))
    .toBeInTheDocument();
  await expect.element(screen.getByText("4 шт")).toBeInTheDocument();
});

test("template page shows absent hours and no materials", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage(`${pathsRouter.products}/template/2`);

  await expect
    .element(screen.getByRole("heading", { name: "Полка" }))
    .toBeInTheDocument();
  const notSpecified = screen.getByText("не указано");
  await expect.element(notSpecified.first()).toBeInTheDocument();
  await expect
    .element(screen.getByText("Материалы не добавлены"))
    .toBeInTheDocument();
});

test("template page shows deleted variant by name", async () => {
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
  const screen = await renderPage(`${pathsRouter.products}/template/4`);

  await expect
    .element(screen.getByText("Скрытый вариант (Доска сосна) (скрыт)"))
    .toBeInTheDocument();
  await expect.element(screen.getByText("2 шт")).toBeInTheDocument();
});

test("unknown template shows not found", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage(`${pathsRouter.products}/template/999`);

  await expect
    .element(screen.getByRole("heading", { name: "Запись не найдена" }))
    .toBeInTheDocument();
});
