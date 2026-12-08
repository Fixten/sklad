import { expect, test } from "vitest";
import { page } from "vitest/browser";

import pathsRouter from "@/router/paths.router";

import CreateProductTemplatePage from "./CreateProductTemplatePage";
import TemplateCardPage from "./TemplateCardPage";
import { catalogFixtures, renderPage, stubPageApi } from "./testHarness";

import ProductTemplatePage from "./index";

const viewport = () => page.elementLocator(document.body);

test("renders the template list", async () => {
  stubPageApi(catalogFixtures);
  await renderPage(<ProductTemplatePage />, pathsRouter.productTemplates);

  await expect.element(page.getByText("Табурет")).toBeInTheDocument();
  await expect(viewport()).toMatchScreenshot();
});

test("renders the empty template list", async () => {
  stubPageApi({ ...catalogFixtures, templates: [] });
  await renderPage(<ProductTemplatePage />, pathsRouter.productTemplates);

  await expect.element(page.getByText("Шаблонов пока нет")).toBeInTheDocument();
  await expect(viewport()).toMatchScreenshot();
});

test("renders template detail with materials", async () => {
  stubPageApi(catalogFixtures);
  await renderPage(
    <TemplateCardPage />,
    pathsRouter.productTemplate,
    `${pathsRouter.productTemplates}/1`,
  );

  await expect
    .element(page.getByRole("heading", { name: "Табурет", level: 1 }))
    .toBeInTheDocument();
  await expect
    .element(page.getByText("Доска сосна - Доска 100x20"))
    .toBeInTheDocument();
  await expect(viewport()).toMatchScreenshot();
});

test("renders template detail with hidden-deleted variant", async () => {
  stubPageApi({
    ...catalogFixtures,
    templates: [
      {
        id: 3,
        name: "Стул",
        description: "Стул со скрытым вариантом",
        production_instructions: null,
        drawing_description: null,
        expected_production_work_hours: 1,
        development_work_hours: null,
        materials: [{ material_variant_id: 102, quantity: 2 }],
        created_at: "2026-01-01T00:00:00.000Z",
      },
    ],
  });
  await renderPage(
    <TemplateCardPage />,
    pathsRouter.productTemplate,
    `${pathsRouter.productTemplates}/3`,
  );

  await expect
    .element(page.getByRole("heading", { name: "Стул", level: 1 }))
    .toBeInTheDocument();
  await expect
    .element(page.getByText("Доска сосна - Скрытый вариант (Скрыто)"))
    .toBeInTheDocument();
  await expect(viewport()).toMatchScreenshot();
});

test("renders template not found", async () => {
  stubPageApi(catalogFixtures);
  await renderPage(
    <TemplateCardPage />,
    pathsRouter.productTemplate,
    `${pathsRouter.productTemplates}/999`,
  );

  await expect
    .element(page.getByRole("heading", { name: "Запись не найдена" }))
    .toBeInTheDocument();
  await expect(viewport()).toMatchScreenshot();
});

test("renders the template list with hidden templates revealed", async () => {
  stubPageApi({
    ...catalogFixtures,
    templates: [
      ...catalogFixtures.templates,
      {
        id: 3,
        name: "Скрытый шаблон",
        description: "Скрытый",
        production_instructions: null,
        drawing_description: null,
        expected_production_work_hours: 1,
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

  await screen.getByRole("button", { name: "Показать скрытые" }).click();
  await expect.element(page.getByText("Скрытый шаблон")).toBeInTheDocument();
  await expect(viewport()).toMatchScreenshot();
});

test("renders the create template form", async () => {
  stubPageApi(catalogFixtures);
  await renderPage(
    <CreateProductTemplatePage />,
    pathsRouter.productTemplateNew,
  );

  await expect.element(page.getByLabelText("Название")).toBeInTheDocument();
  await expect(viewport()).toMatchScreenshot();
});

test("renders the create template form with one material row", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage(
    <CreateProductTemplatePage />,
    pathsRouter.productTemplateNew,
  );

  await screen.getByRole("button", { name: "Добавить материал" }).click();
  await expect
    .element(screen.getByRole("button", { name: "Удалить материал" }))
    .toBeInTheDocument();
  await expect(viewport()).toMatchScreenshot();
});

test("renders the edit template form", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage(
    <TemplateCardPage />,
    pathsRouter.productTemplate,
    `${pathsRouter.productTemplates}/1`,
  );

  await screen.getByRole("button", { name: "Редактировать" }).click();
  await expect.element(page.getByLabelText("Название")).toBeInTheDocument();
  await expect(viewport()).toMatchScreenshot();
});
