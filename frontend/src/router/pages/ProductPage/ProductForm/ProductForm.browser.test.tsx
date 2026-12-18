import { expect, test } from "vitest";

import { ErrorMessages } from "@/constants/Errors";
import type { ProductTemplateModel } from "@/features/ProductTemplate/ProductTemplate.model";
import type { VariantModel } from "@/features/Variant/Variant.model";
import pathsRouter from "@/router/paths.router";
import { errorResponse, stubRoutes } from "@/test/apiStub.vitest";

import ProductCardPage from "../ProductCardPage";
import {
  catalogFixtures,
  type Page,
  pageRoutes,
  renderPage,
  stubPageApi,
} from "../testHarness";

import CreateProductForm from "./CreateProductForm";

const squareMeterVariant: VariantModel = {
  id: 103,
  name: "Лист 2x1",
  unit: "square_meters",
  material_id: 10,
  has_photo: false,
  created_at: "2026-01-01T00:00:00.000Z",
};

const squareMeterTemplate: ProductTemplateModel = {
  id: 5,
  name: "Лист",
  description: null,
  production_instructions: null,
  drawing_description: null,
  expected_production_work_hours: null,
  development_work_hours: null,
  materials: [{ material_variant_id: 103, quantity: 2.5 }],
  created_at: "2026-01-01T00:00:00.000Z",
};

const hiddenVariantTemplate: ProductTemplateModel = {
  id: 6,
  name: "Скрытый набор",
  description: null,
  production_instructions: null,
  drawing_description: null,
  expected_production_work_hours: null,
  development_work_hours: null,
  materials: [{ material_variant_id: 102, quantity: 2 }],
  created_at: "2026-01-01T00:00:00.000Z",
};

async function pick(screen: Page, label: string, name: string, index = 0) {
  await screen.getByLabelText(label).nth(index).fill(name);
  await screen.getByRole("option", { name }).click();
}

test("requires a name before creating", async () => {
  const requests = stubPageApi(catalogFixtures);
  const screen = await renderPage(
    <CreateProductForm />,
    pathsRouter.productNew,
  );

  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(screen.getByText("Укажите название"))
    .toBeInTheDocument();
  expect(requests.some((request) => request.method === "POST")).toBe(false);
});

test("creates a product and opens it", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage(
    <CreateProductForm />,
    pathsRouter.productNew,
  );

  await screen.getByLabelText("Название").fill("Новое изделие");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect.element(screen.getByText("Изделие создано")).toBeInTheDocument();
  await expect
    .poll(() => screen.router.state.location.pathname)
    .toBe(`${pathsRouter.products}/3`);
});

test("shows an active name conflict and keeps the value", async () => {
  const routes = pageRoutes(catalogFixtures);
  stubRoutes({
    ...routes,
    "/api/product/templates": {
      ...routes["/api/product/templates"],
      post: () => errorResponse(409, ErrorMessages.NAME_ALREADY_EXISTS),
    },
  });
  const screen = await renderPage(
    <CreateProductForm />,
    pathsRouter.productNew,
  );

  await screen.getByLabelText("Название").fill("Дубль");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(screen.getByText("Такое имя уже занято."))
    .toBeInTheDocument();
  await expect.element(screen.getByLabelText("Название")).toHaveValue("Дубль");
});

test("explains that an archived product holds the name", async () => {
  const routes = pageRoutes(catalogFixtures);
  stubRoutes({
    ...routes,
    "/api/product/templates": {
      ...routes["/api/product/templates"],
      post: () => errorResponse(409, ErrorMessages.NAME_RESERVED_BY_HIDDEN),
    },
  });
  const screen = await renderPage(
    <CreateProductForm />,
    pathsRouter.productNew,
  );

  await screen.getByLabelText("Название").fill("Архивный стенд");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(
      screen.getByText(
        "Имя занято архивным изделием. Восстановите его или выберите другое имя.",
      ),
    )
    .toBeInTheDocument();
});

test("saves edits from the product page", async () => {
  const requests = stubPageApi(catalogFixtures);
  const screen = await renderPage(
    <ProductCardPage />,
    pathsRouter.product,
    `${pathsRouter.products}/1`,
  );

  await screen.getByRole("button", { name: "Редактировать" }).click();
  await screen.getByLabelText("Название").fill("Табурет 2");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(screen.getByText("Изделие сохранено"))
    .toBeInTheDocument();
  const patch = requests.find(
    (request) =>
      request.method === "PATCH" && request.path === "/api/product/templates/1",
  );
  expect(patch?.body).toMatchObject({ name: "Табурет 2" });
  await expect
    .element(screen.getByRole("heading", { name: "Табурет 2" }))
    .toBeInTheDocument();
});

test("duplicates a product into the create form", async () => {
  const requests = stubPageApi(catalogFixtures);
  const source = catalogFixtures.templates[0] as ProductTemplateModel;
  const screen = await renderPage(
    <CreateProductForm />,
    pathsRouter.productNew,
    { pathname: pathsRouter.productNew, state: { duplicateFrom: source } },
  );

  await expect
    .element(screen.getByRole("heading", { name: "Добавить изделие" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByLabelText("Название"))
    .toHaveValue("Табурет (копия)");
  await expect
    .element(screen.getByLabelText("Описание"))
    .toHaveValue("Простой табурет");
  await expect
    .element(screen.getByLabelText("Инструкция"))
    .toHaveValue("Собрать по инструкции");
  await expect
    .element(screen.getByLabelText("Рисунок"))
    .toHaveValue("Чертёж 1");
  await expect
    .element(screen.getByLabelText("Ожидаемые часы производства"))
    .toHaveValue("2.5");
  await expect
    .element(screen.getByLabelText("Часы разработки"))
    .toHaveValue("1");
  await expect
    .element(screen.getByLabelText("Вариант").nth(0))
    .toHaveValue("Доска сосна - Доска 100x20");
  await expect
    .element(screen.getByLabelText("Количество").nth(1))
    .toHaveValue("4");
  expect(requests.some((request) => request.method === "POST")).toBe(false);

  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect.element(screen.getByText("Изделие создано")).toBeInTheDocument();
  const post = requests.find((request) => request.method === "POST");
  expect(post?.body).toMatchObject({
    name: "Табурет (копия)",
    materials: [
      { material_variant_id: 100, quantity: 2 },
      { material_variant_id: 101, quantity: 4 },
    ],
  });
});

test("offers only active unused variants and shows their unit", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage(
    <CreateProductForm />,
    pathsRouter.productNew,
  );

  await screen.getByRole("button", { name: "Добавить материал" }).click();
  await pick(screen, "Вариант", "Доска сосна - Доска 100x20");
  await expect
    .element(screen.getByText("м", { exact: true }))
    .toBeInTheDocument();

  await screen.getByRole("button", { name: "Добавить материал" }).click();
  await screen.getByLabelText("Вариант").nth(1).fill("Доска");

  await expect
    .element(screen.getByRole("option", { name: "Доска сосна - Доска 100x20" }))
    .not.toBeInTheDocument();
  await expect
    .element(screen.getByRole("option", { name: /Скрытый вариант/ }))
    .not.toBeInTheDocument();
});

test("marks a hidden variant row and blocks saving", async () => {
  const requests = stubPageApi({
    ...catalogFixtures,
    templates: [hiddenVariantTemplate],
  });
  const screen = await renderPage(
    <ProductCardPage />,
    pathsRouter.product,
    `${pathsRouter.products}/6`,
  );

  await screen.getByRole("button", { name: "Редактировать" }).click();
  await expect
    .element(screen.getByLabelText("Вариант"))
    .toHaveValue("Доска сосна - Скрытый вариант (Скрыто)");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(screen.getByText("Скрыто, восстановите, чтобы продолжить."))
    .toBeInTheDocument();
  expect(requests.some((request) => request.method === "PATCH")).toBe(false);
});

test("shows the saved area and derives a new one from dimensions", async () => {
  const requests = stubPageApi({
    ...catalogFixtures,
    variants: [...catalogFixtures.variants, squareMeterVariant],
    templates: [...catalogFixtures.templates, squareMeterTemplate],
  });
  const screen = await renderPage(
    <ProductCardPage />,
    pathsRouter.product,
    `${pathsRouter.products}/5`,
  );

  await screen.getByRole("button", { name: "Редактировать" }).click();
  await expect.element(screen.getByText("2.5 м²")).toBeInTheDocument();

  await screen.getByLabelText("Длина").fill("2");
  await screen.getByLabelText("Ширина").fill("2");

  await expect.element(screen.getByText("4 м²")).toBeInTheDocument();
  await screen.getByRole("button", { name: "Сохранить" }).click();
  const patch = requests.find((request) => request.method === "PATCH");
  expect(patch?.body).toMatchObject({
    materials: [{ material_variant_id: 103, quantity: 4 }],
  });
});
