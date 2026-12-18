import { expect, test } from "vitest";
import { page } from "vitest/browser";

import pathsRouter from "@/router/paths.router";
import { errorResponse, stubRoutes } from "@/test/apiStub.vitest";

import { productItem } from "./catalogFixtures";
import ProductCardPage from "./ProductCardPage";
import CreateProductForm from "./ProductForm/CreateProductForm";
import {
  catalogFixtures,
  pageRoutes,
  renderPage,
  stubPageApi,
} from "./testHarness";

import ProductPage from "./index";

const viewport = () => page.elementLocator(document.body);

test("renders the product list with stock", async () => {
  stubPageApi(catalogFixtures);
  await renderPage(<ProductPage />, pathsRouter.products);

  await expect.element(page.getByText("Табурет")).toBeInTheDocument();
  await expect.element(page.getByText("В наличии: 2")).toBeInTheDocument();
  await expect(viewport()).toMatchScreenshot();
});

test("renders the empty product list", async () => {
  stubPageApi({ ...catalogFixtures, templates: [] });
  await renderPage(<ProductPage />, pathsRouter.products);

  await expect.element(page.getByText("Изделий пока нет")).toBeInTheDocument();
  await expect(viewport()).toMatchScreenshot();
});

test("renders the product list with no search matches", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage(<ProductPage />, pathsRouter.products);

  await screen.getByLabelText("Поиск").fill("нет такого");
  await expect.element(page.getByText("Ничего не найдено")).toBeInTheDocument();
  await expect(viewport()).toMatchScreenshot();
});

test("renders the product list load error", async () => {
  stubRoutes({
    ...pageRoutes(catalogFixtures),
    "/api/product/templates": { get: () => errorResponse(400, "fail") },
  });
  await renderPage(<ProductPage />, pathsRouter.products);

  await expect
    .element(page.getByText("Не удалось загрузить данные"))
    .toBeInTheDocument();
  await expect(viewport()).toMatchScreenshot();
});

test("renders product detail with units", async () => {
  stubPageApi(catalogFixtures);
  await renderPage(
    <ProductCardPage />,
    pathsRouter.product,
    `${pathsRouter.products}/1`,
  );

  await expect
    .element(page.getByRole("heading", { name: "Табурет", level: 1 }))
    .toBeInTheDocument();
  await expect.element(page.getByText("Доска 100x20")).toBeInTheDocument();
  await expect.element(page.getByText("2026-01-05")).toBeInTheDocument();
  await expect(viewport()).toMatchScreenshot();
});

test("renders product detail without units", async () => {
  stubPageApi(catalogFixtures);
  await renderPage(
    <ProductCardPage />,
    pathsRouter.product,
    `${pathsRouter.products}/2`,
  );

  await expect
    .element(page.getByRole("heading", { name: "Полка", level: 1 }))
    .toBeInTheDocument();
  await expect
    .element(page.getByText("Экземпляров пока нет"))
    .toBeInTheDocument();
  await expect(viewport()).toMatchScreenshot();
});

test("renders product detail with hidden-deleted variant", async () => {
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
    <ProductCardPage />,
    pathsRouter.product,
    `${pathsRouter.products}/3`,
  );

  await expect
    .element(page.getByRole("heading", { name: "Стул", level: 1 }))
    .toBeInTheDocument();
  await expect
    .element(page.getByText("Скрытый вариант (Скрыто)"))
    .toBeInTheDocument();
  await expect(viewport()).toMatchScreenshot();
});

test("renders archived product detail with readable units", async () => {
  stubPageApi({
    ...catalogFixtures,
    templates: [
      ...catalogFixtures.templates,
      {
        id: 4,
        name: "Архивный стенд",
        description: "Архивное изделие",
        production_instructions: null,
        drawing_description: null,
        expected_production_work_hours: 1,
        development_work_hours: null,
        materials: [],
        created_at: "2026-01-01T00:00:00.000Z",
        deleted_at: "2026-01-02T00:00:00.000Z",
      },
    ],
    items: [
      ...catalogFixtures.items,
      productItem(5, 4, "In stock", "2026-02-01T12:00:00.000Z"),
    ],
  });
  await renderPage(
    <ProductCardPage />,
    pathsRouter.product,
    `${pathsRouter.products}/4`,
  );

  await expect
    .element(page.getByRole("heading", { name: "Архивный стенд", level: 1 }))
    .toBeInTheDocument();
  await expect
    .element(page.getByRole("button", { name: "Переименовать" }))
    .toBeInTheDocument();
  await expect
    .element(page.getByRole("button", { name: "Восстановить" }))
    .toBeInTheDocument();
  await expect.element(page.getByText("2026-02-01")).toBeInTheDocument();
  await expect(viewport()).toMatchScreenshot();
});

test("renders product not found", async () => {
  stubPageApi(catalogFixtures);
  await renderPage(
    <ProductCardPage />,
    pathsRouter.product,
    `${pathsRouter.products}/999`,
  );

  await expect
    .element(page.getByRole("heading", { name: "Запись не найдена" }))
    .toBeInTheDocument();
  await expect(viewport()).toMatchScreenshot();
});

test("renders the product list with archived products revealed", async () => {
  stubPageApi({
    ...catalogFixtures,
    templates: [
      ...catalogFixtures.templates,
      {
        id: 3,
        name: "Архивный стенд",
        description: "Архивный",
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
  const screen = await renderPage(<ProductPage />, pathsRouter.products);

  await screen.getByRole("button", { name: "Показать архивные" }).click();
  await expect.element(page.getByText("Архивный стенд")).toBeInTheDocument();
  await expect(viewport()).toMatchScreenshot();
});

test("renders the create product form", async () => {
  stubPageApi(catalogFixtures);
  await renderPage(<CreateProductForm />, pathsRouter.productNew);

  await expect.element(page.getByLabelText("Название")).toBeInTheDocument();
  await expect(viewport()).toMatchScreenshot();
});

test("renders the create product form with one material row", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage(
    <CreateProductForm />,
    pathsRouter.productNew,
  );

  await screen.getByRole("button", { name: "Добавить материал" }).click();
  await expect
    .element(screen.getByRole("button", { name: "Удалить материал" }))
    .toBeInTheDocument();
  await expect(viewport()).toMatchScreenshot();
});

test("renders the duplicate product form", async () => {
  stubPageApi(catalogFixtures);
  await renderPage(<CreateProductForm />, pathsRouter.productNew, {
    pathname: pathsRouter.productNew,
    state: {
      duplicateFrom: catalogFixtures.templates[0],
    },
  });

  await expect
    .element(page.getByLabelText("Название"))
    .toHaveValue("Табурет (копия)");
  await expect(viewport()).toMatchScreenshot();
});

test("renders the edit product form", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage(
    <ProductCardPage />,
    pathsRouter.product,
    `${pathsRouter.products}/1`,
  );

  await screen.getByRole("button", { name: "Редактировать" }).click();
  await expect.element(page.getByLabelText("Название")).toBeInTheDocument();
  await expect(viewport()).toMatchScreenshot();
});

test("renders the archived product rename form", async () => {
  stubPageApi({
    ...catalogFixtures,
    templates: [
      ...catalogFixtures.templates,
      {
        id: 4,
        name: "Архивный стенд",
        description: "Архивное изделие",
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
    <ProductCardPage />,
    pathsRouter.product,
    `${pathsRouter.products}/4`,
  );

  await screen.getByRole("button", { name: "Переименовать" }).click();
  await expect.element(page.getByLabelText("Название")).toBeInTheDocument();
  await expect(viewport()).toMatchScreenshot();
});
