import { expect, test } from "vitest";

import pathsRouter from "@/router/paths.router";
import { errorResponse } from "@/test/apiStub.vitest";

import {
  createRoutes,
  initialValuesFor,
  renderCreatePage,
  type PageFixtures,
} from "./testHarness";

type Screen = Awaited<ReturnType<typeof renderCreatePage>>;

const selectTemplate = async (screen: Screen) => {
  await screen.getByLabelText("Шаблон").click();
  await screen.getByRole("option", { name: "Табурет" }).click();
};

const chooseSupply = async (screen: Screen, name: string) => {
  await screen.getByLabelText("Поставка").click();
  await screen.getByRole("option", { name: new RegExp(name) }).click();
};

test("selecting a template fills material rows and hours", async () => {
  const screen = await renderCreatePage();

  await selectTemplate(screen);

  await expect.element(screen.getByLabelText("Количество")).toHaveValue("2");
  await expect
    .element(screen.getByLabelText("Фактические часы производства"))
    .toHaveValue("2.5");
});

test("switching mode hides and shows supply selection, batch is restored", async () => {
  const screen = await renderCreatePage();
  await selectTemplate(screen);
  await screen.getByRole("button", { name: "Партия" }).click();
  await screen.getByLabelText("Количество изделий").fill("3");

  await expect.element(screen.getByLabelText("Поставка")).toBeInTheDocument();
  await screen.getByRole("radio", { name: "Записать существующее" }).click();
  await expect
    .element(screen.getByLabelText("Поставка"))
    .not.toBeInTheDocument();
  await expect
    .element(screen.getByLabelText("Количество изделий"))
    .not.toBeInTheDocument();

  await screen.getByRole("radio", { name: "Произвести" }).click();
  await expect.element(screen.getByLabelText("Поставка")).toBeInTheDocument();
  await expect
    .element(screen.getByLabelText("Количество изделий"))
    .toHaveValue("3");
});

test("selected supply order reaches the create request", async () => {
  const screen = await renderCreatePage();
  await selectTemplate(screen);
  await chooseSupply(screen, "Поставка #201");
  await chooseSupply(screen, "Поставка #200");
  await screen
    .getByRole("button", { name: "Переместить поставку 2 выше" })
    .click();

  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .poll(() =>
      screen.requests.some(
        (row) => row.method === "POST" && row.path === "/api/product/items",
      ),
    )
    .toBe(true);
  const request = screen.requests.find(
    (row) => row.method === "POST" && row.path === "/api/product/items",
  );
  expect(request?.body).toMatchObject({
    materials: [{ supply_ids: [200, 201] }],
  });
});

test("batch toggle exposes count and posts to the batch endpoint", async () => {
  const screen = await renderCreatePage();
  await selectTemplate(screen);

  await screen.getByRole("button", { name: "Партия" }).click();
  await screen.getByLabelText("Количество изделий").fill("2");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .poll(() =>
      screen.requests.some(
        (row) =>
          row.method === "POST" && row.path === "/api/product/items/batch",
      ),
    )
    .toBe(true);
  const request = screen.requests.find(
    (row) => row.method === "POST" && row.path === "/api/product/items/batch",
  );
  expect(request?.body).toMatchObject({ count: 2 });
  await expect
    .poll(() => screen.router.state.location.pathname)
    .toBe(pathsRouter.products);
  await expect
    .element(screen.getByText("Создано изделий: 2"))
    .toBeInTheDocument();
});

test("server failure shows the inline error and keeps entered values", async () => {
  const routes = createRoutes();
  routes["/api/product/items"] = {
    post: () => errorResponse(409, "Insufficient supply stock"),
  };
  const screen = await renderCreatePage({ routes });
  await selectTemplate(screen);
  await screen.getByLabelText("Заметки").fill("Важная заметка");

  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(screen.getByText("Недостаточно материала на выбранных поставках."))
    .toBeInTheDocument();
  await expect
    .element(screen.getByLabelText("Заметки"))
    .toHaveValue("Важная заметка");
  expect(screen.router.state.location.pathname).toBe(pathsRouter.productNew);
});

test("soft-deleted supplies are not offered", async () => {
  const fixtures: PageFixtures = {};
  const screen = await renderCreatePage({ fixtures });
  await selectTemplate(screen);

  await screen.getByLabelText("Поставка").click();

  await expect
    .element(screen.getByRole("option", { name: /Поставка #200/ }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("option", { name: /Поставка #203/ }))
    .not.toBeInTheDocument();
});

test("record-existing after batch does not create a batch", async () => {
  const screen = await renderCreatePage({
    initialValues: initialValuesFor("produce", true),
  });
  await screen.getByRole("radio", { name: "Записать существующее" }).click();
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .poll(() =>
      screen.requests.some(
        (row) => row.method === "POST" && row.path === "/api/product/items",
      ),
    )
    .toBe(true);
  expect(
    screen.requests.filter(
      (row) => row.method === "POST" && row.path === "/api/product/items/batch",
    ),
  ).toEqual([]);
});

test("shows the hours validation error without posting", async () => {
  const screen = await renderCreatePage({
    initialValues: initialValuesFor("produce"),
  });
  await screen.getByLabelText("Фактические часы производства").fill("-1");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(screen.getByText("Укажите часы производства"))
    .toBeInTheDocument();
  expect(screen.requests.filter((row) => row.method === "POST")).toEqual([]);
});

test("single create navigates to the item page with a success toast", async () => {
  const screen = await renderCreatePage({
    initialValues: initialValuesFor("produce"),
  });
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .poll(() => screen.router.state.location.pathname)
    .toBe("/products/99");
  await expect.element(screen.getByText("Изделие создано")).toBeInTheDocument();
});
