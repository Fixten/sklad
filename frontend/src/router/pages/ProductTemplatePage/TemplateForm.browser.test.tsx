import { expect, test } from "vitest";

import type { ProductTemplateModel } from "@/features/ProductTemplate/ProductTemplate.model";
import pathsRouter from "@/router/paths.router";
import { errorResponse, stubRoutes } from "@/test/apiStub.vitest";

import {
  catalogFixtures,
  pageRoutes,
  renderPage,
  stubPageApi,
} from "./testHarness";

const templates = catalogFixtures.templates;

test("creates template and navigates to its page", async () => {
  const created = {
    id: 99,
    name: "Новый шаблон",
    description: null,
    production_instructions: null,
    drawing_description: null,
    expected_production_work_hours: 1.5,
    development_work_hours: null,
    materials: [],
    created_at: "2026-01-01T00:00:00.000Z",
  };
  stubRoutes({
    ...pageRoutes(catalogFixtures),
    "/api/product-template": {
      get: () => [...templates, created],
      post: () => created,
    },
  });
  const screen = await renderPage(pathsRouter.productTemplateNew);

  await expect
    .element(screen.getByRole("heading", { name: "Добавить шаблон" }))
    .toBeInTheDocument();
  await screen.getByLabelText("Название").fill("Новый шаблон");
  await screen.getByLabelText("Ожидаемые часы производства").fill("1.5");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(screen.getByRole("heading", { name: "Новый шаблон" }))
    .toBeInTheDocument();
  await expect.element(screen.getByText("Шаблон создан")).toBeInTheDocument();
});

test("shows validation errors and keeps values on submit failure", async () => {
  stubRoutes({
    ...pageRoutes(catalogFixtures),
    "/api/product-template": {
      get: () => templates,
      post: () => errorResponse(409, "Name already exists"),
    },
  });
  const screen = await renderPage(pathsRouter.productTemplateNew);

  await screen.getByRole("button", { name: "Сохранить" }).click();
  await expect
    .element(screen.getByText("Укажите название"))
    .toBeInTheDocument();

  await screen.getByLabelText("Название").fill("Дубль");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(screen.getByText("Такое имя уже занято."))
    .toBeInTheDocument();
  await expect.element(screen.getByLabelText("Название")).toHaveValue("Дубль");
});

test("validates hours and material rows", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage(pathsRouter.productTemplateNew);

  await screen.getByLabelText("Название").fill("Проверка");
  await screen.getByLabelText("Ожидаемые часы производства").fill("-1");
  await screen.getByRole("button", { name: "Добавить материал" }).click();
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(screen.getByText("Часы не могут быть отрицательными"))
    .toBeInTheDocument();
  await expect
    .element(screen.getByText("Выберите вариант"))
    .toBeInTheDocument();
  await expect
    .element(screen.getByText("Укажите количество"))
    .toBeInTheDocument();
});

test("edits template from page", async () => {
  const updated: ProductTemplateModel = {
    ...(templates[0] as ProductTemplateModel),
    name: "Табурет 2",
  };
  stubRoutes({
    ...pageRoutes({
      ...catalogFixtures,
      templates: [updated, templates[1] as ProductTemplateModel],
    }),
    "/api/product-template/{id}": {
      patch: () => updated,
    },
  });
  const screen = await renderPage(`${pathsRouter.products}/template/1`);

  await screen.getByRole("button", { name: "Редактировать" }).click();
  await screen.getByLabelText("Название").fill("Табурет 2");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect.element(screen.getByText("Шаблон сохранён")).toBeInTheDocument();
  await expect
    .element(screen.getByRole("heading", { name: "Табурет 2" }))
    .toBeInTheDocument();
});

test("duplicates template from page with prefilled values", async () => {
  const created: ProductTemplateModel = {
    ...(templates[0] as ProductTemplateModel),
    id: 100,
    name: "Табурет (копия)",
  };
  stubRoutes({
    ...pageRoutes(catalogFixtures),
    "/api/product-template": {
      get: () => [...templates, created],
      post: () => created,
    },
  });
  const screen = await renderPage(`${pathsRouter.products}/template/1`);

  await screen.getByRole("button", { name: "Дублировать" }).click();
  await expect
    .element(screen.getByRole("heading", { name: "Добавить шаблон" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByLabelText("Название"))
    .toHaveValue("Табурет (копия)");
  await screen.getByRole("button", { name: "Сохранить" }).click();
  await expect.element(screen.getByText("Шаблон создан")).toBeInTheDocument();
});

test("command palette adds template navigates to create page", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage();

  await screen.getByPlaceholder("Начать работу").click();
  await screen.getByRole("option", { name: "Добавить шаблон" }).click();
  await expect
    .element(screen.getByRole("heading", { name: "Добавить шаблон" }))
    .toBeInTheDocument();
});

test("duplicates template from card", async () => {
  const created: ProductTemplateModel = {
    ...(templates[0] as ProductTemplateModel),
    id: 101,
    name: "Табурет (копия)",
  };
  stubRoutes({
    ...pageRoutes(catalogFixtures),
    "/api/product-template": {
      get: () => [...templates, created],
      post: () => created,
    },
  });
  const screen = await renderPage();

  const duplicate = screen.getByRole("button", { name: "Дублировать" }).first();
  await duplicate.click();
  await expect
    .element(screen.getByLabelText("Название"))
    .toHaveValue("Табурет (копия)");
});

test("validates piece quantity as whole number", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage(pathsRouter.productTemplateNew);

  await screen.getByLabelText("Название").fill("С проверкой");
  await screen.getByRole("button", { name: "Добавить материал" }).click();
  await screen.getByLabelText("Вариант").click();
  await screen.getByRole("option", { name: "Саморез 35 (Болт)" }).click();
  await screen.getByLabelText("Количество").fill("1.5");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(screen.getByText("Количество в штуках должно быть целым"))
    .toBeInTheDocument();
});

test("cancels edit and discards changes", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage(`${pathsRouter.products}/template/1`);

  await screen.getByRole("button", { name: "Редактировать" }).click();
  await screen.getByLabelText("Название").fill("Изменённый");
  await screen.getByRole("button", { name: "Отмена" }).click();

  await expect
    .element(screen.getByRole("heading", { name: "Табурет" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByLabelText("Название"))
    .not.toBeInTheDocument();

  await screen.getByRole("button", { name: "Редактировать" }).click();
  await expect
    .element(screen.getByLabelText("Название"))
    .toHaveValue("Табурет");
});

test("cancels create and returns to catalog", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage(pathsRouter.productTemplateNew);

  await screen.getByLabelText("Название").fill("Черновик");
  await screen.getByRole("button", { name: "Отмена" }).click();

  await expect
    .element(screen.getByRole("heading", { name: "Шаблоны изделий" }))
    .toBeInTheDocument();
});

test("shows mapped variant-already-in-template error on edit and preserves values", async () => {
  stubRoutes({
    ...pageRoutes(catalogFixtures),
    "/api/product-template/{id}": {
      patch: () => errorResponse(409, "Variant is already in this template"),
    },
  });
  const screen = await renderPage(`${pathsRouter.products}/template/1`);

  await screen.getByRole("button", { name: "Редактировать" }).click();
  await screen.getByLabelText("Название").fill("Табурет новый");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(screen.getByText("Этот вариант уже добавлен."))
    .toBeInTheDocument();
  await expect
    .element(screen.getByLabelText("Название"))
    .toHaveValue("Табурет новый");
  await expect
    .element(screen.getByText("Шаблон сохранён"))
    .not.toBeInTheDocument();
});

test("shows root error on generic create failure and preserves values", async () => {
  stubRoutes({
    ...pageRoutes(catalogFixtures),
    "/api/product-template": {
      get: () => templates,
      post: () => errorResponse(500, "Unexpected failure"),
    },
  });
  const screen = await renderPage(pathsRouter.productTemplateNew);

  await screen.getByLabelText("Название").fill("Новый шаблон");
  await screen.getByLabelText("Ожидаемые часы производства").fill("1.5");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(screen.getByText("Unexpected failure"))
    .toBeInTheDocument();
  await expect
    .element(screen.getByLabelText("Название"))
    .toHaveValue("Новый шаблон");
  await expect
    .element(screen.getByLabelText("Ожидаемые часы производства"))
    .toHaveValue(1.5);
  await expect
    .element(screen.getByText("Шаблон создан"))
    .not.toBeInTheDocument();
  await expect
    .element(screen.getByRole("heading", { name: "Добавить шаблон" }))
    .toBeInTheDocument();
});

test("shows root error on generic edit failure and preserves values", async () => {
  stubRoutes({
    ...pageRoutes(catalogFixtures),
    "/api/product-template/{id}": {
      patch: () => errorResponse(500, "Unexpected failure"),
    },
  });
  const screen = await renderPage(`${pathsRouter.products}/template/1`);

  await screen.getByRole("button", { name: "Редактировать" }).click();
  await screen.getByLabelText("Название").fill("Табурет новый");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(screen.getByText("Unexpected failure"))
    .toBeInTheDocument();
  await expect
    .element(screen.getByLabelText("Название"))
    .toHaveValue("Табурет новый");
  await expect
    .element(screen.getByText("Шаблон сохранён"))
    .not.toBeInTheDocument();
});
