import { expect, test } from "vitest";

import pathsRouter from "@/router/paths.router";
import { errorResponse, stubRoutes } from "@/test/apiStub.vitest";

import TemplateCardPage from "./TemplateCardPage";
import {
  catalogFixtures,
  pageRoutes,
  renderPage,
  stubPageApi,
} from "./testHarness";

import ProductTemplatePage from "./index";

test("renders templates list with command palette action", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage(
    <ProductTemplatePage />,
    pathsRouter.productTemplates,
  );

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
    "/api/product/templates": { get: pending },
    "/api/material": { get: pending },
    "/api/material-type": { get: pending },
    "/api/material-variant": { get: pending },
  });
  const screen = await renderPage(
    <ProductTemplatePage />,
    pathsRouter.productTemplates,
  );

  await expect.element(screen.getByText("Загрузка...")).toBeInTheDocument();
});

test("shows error state when catalog fails to load", async () => {
  stubRoutes({
    "/api/product/templates": { get: () => errorResponse(400, "fail") },
    "/api/material": { get: () => [] },
    "/api/material-type": { get: () => [] },
    "/api/material-variant": { get: () => [] },
  });
  const screen = await renderPage(
    <ProductTemplatePage />,
    pathsRouter.productTemplates,
  );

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
  const screen = await renderPage(
    <ProductTemplatePage />,
    pathsRouter.productTemplates,
  );

  await expect
    .element(screen.getByText("Шаблонов пока нет"))
    .toBeInTheDocument();
});

test("renders template cards with summary and hours", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage(
    <ProductTemplatePage />,
    pathsRouter.productTemplates,
  );

  await expect.element(screen.getByText("Табурет")).toBeInTheDocument();
  await expect.element(screen.getByText("Простой табурет")).toBeInTheDocument();
  await expect
    .element(screen.getByText("Доска сосна - Доска 100x20, Болт - Саморез 35"))
    .toBeInTheDocument();
  await expect
    .element(screen.getByText("Ожидаемые часы").first())
    .toBeInTheDocument();
  await expect.element(screen.getByText("2.5").first()).toBeInTheDocument();

  await expect.element(screen.getByText("Полка")).toBeInTheDocument();
  await expect
    .element(screen.getByText("не указано").first())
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
  const screen = await renderPage(
    <ProductTemplatePage />,
    pathsRouter.productTemplates,
  );

  await expect
    .element(
      screen.getByText(
        "Доска сосна - Доска 100x20, Болт - Саморез 35, Доска сосна - Скрытый вариант и ещё 1",
      ),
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
  const screen = await renderPage(
    <ProductTemplatePage />,
    pathsRouter.productTemplates,
  );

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
  const screen = await renderPage(
    <ProductTemplatePage />,
    pathsRouter.productTemplates,
  );

  await screen.getByLabelText("Поиск").fill("нет такого");
  await expect
    .element(screen.getByText("Ничего не найдено"))
    .toBeInTheDocument();
});

test("template page shows all fields and materials", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage(
    <TemplateCardPage />,
    pathsRouter.productTemplate,
    `${pathsRouter.productTemplates}/1`,
  );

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
    .element(screen.getByText("Доска сосна - Доска 100x20"))
    .toBeInTheDocument();
  await expect.element(screen.getByText("2 м")).toBeInTheDocument();
  await expect
    .element(screen.getByText("Болт - Саморез 35"))
    .toBeInTheDocument();
  await expect.element(screen.getByText("4 шт")).toBeInTheDocument();
});

test("template page shows absent hours and no materials", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage(
    <TemplateCardPage />,
    pathsRouter.productTemplate,
    `${pathsRouter.productTemplates}/2`,
  );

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
  const screen = await renderPage(
    <TemplateCardPage />,
    pathsRouter.productTemplate,
    `${pathsRouter.productTemplates}/4`,
  );

  await expect
    .element(screen.getByText("Доска сосна - Скрытый вариант (Скрыто)"))
    .toBeInTheDocument();
  await expect.element(screen.getByText("2 шт")).toBeInTheDocument();
});

test("unknown template shows not found", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage(
    <TemplateCardPage />,
    pathsRouter.productTemplate,
    `${pathsRouter.productTemplates}/999`,
  );

  await expect
    .element(screen.getByRole("heading", { name: "Запись не найдена" }))
    .toBeInTheDocument();
});

test("deletes template from card and shows removed toast", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage(
    <ProductTemplatePage />,
    pathsRouter.productTemplates,
  );

  await screen.getByRole("button", { name: "Удалить" }).first().click();
  await expect.element(screen.getByText("Удалить?")).toBeInTheDocument();
  await expect
    .element(
      screen.getByText(
        "Если шаблон используется изделиями, он будет скрыт, а не удалён.",
      ),
    )
    .toBeInTheDocument();
  await screen.getByRole("button", { name: "Да" }).click();

  await expect.element(screen.getByText("Удалено")).toBeInTheDocument();
  await expect.element(screen.getByText("Табурет")).not.toBeInTheDocument();
});

test("soft-deletes referenced template from card and shows deleted toast", async () => {
  stubPageApi({ ...catalogFixtures, referencedTemplateIds: [1] });
  const screen = await renderPage(
    <ProductTemplatePage />,
    pathsRouter.productTemplates,
  );

  await screen.getByRole("button", { name: "Удалить" }).first().click();
  await screen.getByRole("button", { name: "Да" }).click();

  await expect.element(screen.getByText("Удалено")).toBeInTheDocument();
  await expect.element(screen.getByText("Табурет")).not.toBeInTheDocument();

  await screen.getByRole("button", { name: "Показать скрытые" }).click();
  await expect.element(screen.getByText("Табурет")).toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Восстановить" }))
    .toBeInTheDocument();
});

test("reveals hidden templates and restores from card", async () => {
  stubPageApi({
    ...catalogFixtures,
    templates: [
      ...catalogFixtures.templates,
      {
        id: 3,
        name: "Скрытый шаблон",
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
  const screen = await renderPage(
    <ProductTemplatePage />,
    pathsRouter.productTemplates,
  );

  await expect
    .element(screen.getByText("Скрытый шаблон"))
    .not.toBeInTheDocument();
  await screen.getByRole("button", { name: "Показать скрытые" }).click();
  await expect.element(screen.getByText("Скрытый шаблон")).toBeInTheDocument();
  await expect.element(screen.getByText("Скрыто").first()).toBeInTheDocument();

  await screen.getByRole("button", { name: "Восстановить" }).click();
  await expect.element(screen.getByText("Восстановлено")).toBeInTheDocument();
});

test("hidden template page offers rename and restore only", async () => {
  stubPageApi({
    ...catalogFixtures,
    templates: [
      {
        id: 3,
        name: "Скрытый шаблон",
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
    <TemplateCardPage />,
    pathsRouter.productTemplate,
    `${pathsRouter.productTemplates}/3`,
  );

  await expect
    .element(screen.getByRole("heading", { name: "Скрытый шаблон" }))
    .toBeInTheDocument();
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
    .element(screen.getByRole("button", { name: "Дублировать" }))
    .not.toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Удалить" }))
    .not.toBeInTheDocument();
});

test("renames hidden template with name-only save", async () => {
  const requests = stubPageApi({
    ...catalogFixtures,
    templates: [
      {
        id: 3,
        name: "Скрытый шаблон",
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
    <TemplateCardPage />,
    pathsRouter.productTemplate,
    `${pathsRouter.productTemplates}/3`,
  );

  await screen.getByRole("button", { name: "Переименовать" }).click();
  await expect
    .element(screen.getByLabelText("Название"))
    .toHaveValue("Скрытый шаблон");
  await expect
    .element(screen.getByLabelText("Описание"))
    .not.toBeInTheDocument();
  await screen.getByLabelText("Название").fill("Новое имя");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect.element(screen.getByText("Шаблон сохранён")).toBeInTheDocument();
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
  const screen = await renderPage(
    <ProductTemplatePage />,
    pathsRouter.productTemplates,
  );

  await screen.getByRole("button", { name: "Показать скрытые" }).click();
  await screen.getByRole("button", { name: "Восстановить" }).click();

  await expect
    .element(screen.getByText("Не удалось восстановить шаблон"))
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
  const screen = await renderPage(
    <ProductTemplatePage />,
    pathsRouter.productTemplates,
  );

  await screen.getByRole("button", { name: "Удалить" }).first().click();
  await screen.getByRole("button", { name: "Да" }).click();

  await expect
    .element(screen.getByText("Не удалось удалить шаблон"))
    .toBeInTheDocument();
});
