import { expect, test } from "vitest";

import type { ProductTemplateModel } from "@/features/ProductTemplate/ProductTemplate.model";
import pathsRouter from "@/router/paths.router";
import { errorResponse, stubRoutes } from "@/test/apiStub.vitest";

import CreateProductTemplatePage from "./CreateProductTemplatePage";
import TemplateCardPage from "./TemplateCardPage";
import { catalogFixtures, pageRoutes, renderPage } from "./testHarness";

const templates = catalogFixtures.templates;

test("creates template and shows success toast", async () => {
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
    "/api/product/templates": {
      get: () => [...templates, created],
      post: () => created,
    },
  });
  const screen = await renderPage(
    <CreateProductTemplatePage />,
    pathsRouter.productTemplateNew,
  );

  await screen.getByLabelText("Название").fill("Новый шаблон");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect.element(screen.getByText("Шаблон создан")).toBeInTheDocument();
});

test("shows a mapped error and keeps values on submit failure", async () => {
  stubRoutes({
    ...pageRoutes(catalogFixtures),
    "/api/product/templates": {
      get: () => templates,
      post: () => errorResponse(409, "Name already exists"),
    },
  });
  const screen = await renderPage(
    <CreateProductTemplatePage />,
    pathsRouter.productTemplateNew,
  );

  await screen.getByLabelText("Название").fill("Дубль");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(screen.getByText("Такое имя уже занято."))
    .toBeInTheDocument();
  await expect.element(screen.getByLabelText("Название")).toHaveValue("Дубль");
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
    "/api/product/templates/{id}": {
      patch: () => updated,
    },
  });
  const screen = await renderPage(
    <TemplateCardPage />,
    pathsRouter.productTemplate,
    `${pathsRouter.productTemplates}/1`,
  );

  await screen.getByRole("button", { name: "Редактировать" }).click();
  await screen.getByLabelText("Название").fill("Табурет 2");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect.element(screen.getByText("Шаблон сохранён")).toBeInTheDocument();
  await expect
    .element(screen.getByRole("heading", { name: "Табурет 2" }))
    .toBeInTheDocument();
});
