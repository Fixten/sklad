import { generatePath } from "react-router";
import { expect, test } from "vitest";

import pathsRouter from "@/router/paths.router";
import { errorResponse } from "@/test/apiStub.vitest";

import { createFixtures, createRoutes, renderUnitForm } from "./testHarness";

const unitPath = (unitId: string) =>
  generatePath(pathsRouter.productUnit, { unitId });
const productPath = generatePath(pathsRouter.product, { id: "10" });

test("the route product fills material rows and hours", async () => {
  const screen = await renderUnitForm();

  await expect
    .element(screen.getByLabelText("Фактические часы производства"))
    .toHaveValue("2.5");
  await expect
    .element(screen.getByLabelText("Количество на экземпляр").nth(0))
    .toHaveValue("2");
  await expect
    .element(screen.getByLabelText("Количество на экземпляр").nth(1))
    .toHaveValue("4");
  await expect
    .element(screen.getByText("Доска сосна - Доска 100x20"))
    .toBeInTheDocument();
  await expect
    .element(screen.getByText("Сначала распилить доску."))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Добавить материал" }))
    .not.toBeInTheDocument();
  await expect
    .element(screen.getByText("Себестоимость за экземпляр"))
    .toBeInTheDocument();
});

test("estimates the cost of one unit, not the whole batch", async () => {
  const screen = await renderUnitForm();
  await screen.getByLabelText("Количество экземпляров").fill("2");

  await expect.element(screen.getByText("3 990 ₽")).toBeInTheDocument();
});

test("points to the products list when no product exists", async () => {
  const screen = await renderUnitForm({ fixtures: { templates: [] } });

  await expect
    .element(screen.getByText("Изделий пока нет."))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("link", { name: "Добавить изделие" }))
    .toHaveAttribute("href", pathsRouter.products);
});

test("switching mode hides and restores the supply and quantity fields", async () => {
  const screen = await renderUnitForm();
  await screen.getByLabelText("Количество экземпляров").fill("3");

  const toggle = screen.getByRole("button", { name: "Добавить существующее" });
  await toggle.click();
  await expect
    .element(screen.getByLabelText("Поставка").nth(0))
    .not.toBeInTheDocument();
  await expect
    .element(screen.getByLabelText("Количество экземпляров"))
    .not.toBeInTheDocument();

  await screen.getByRole("button", { name: "Добавить новое" }).click();
  await expect
    .element(screen.getByLabelText("Поставка").nth(0))
    .toBeInTheDocument();
  await expect
    .element(screen.getByLabelText("Количество экземпляров"))
    .toHaveValue("3");
});

test("soft-deleted supplies are not offered", async () => {
  const screen = await renderUnitForm();

  await screen.getByLabelText("Поставка").nth(0).click();

  await expect
    .element(screen.getByRole("option", { name: /Поставка #203/ }))
    .not.toBeInTheDocument();
});

test("a hidden material variant is marked and blocks saving", async () => {
  const variants = createFixtures.variants.map((variant) =>
    variant.id === 100
      ? { ...variant, deleted_at: "2026-01-02T00:00:00.000Z" }
      : variant,
  );
  const screen = await renderUnitForm({ fixtures: { variants } });

  await expect
    .element(screen.getByText("Доска сосна - Доска 100x20 (Скрыто)"))
    .toBeInTheDocument();
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(screen.getByText("Скрыто, восстановите, чтобы продолжить."))
    .toBeInTheDocument();
  expect(screen.requests.filter((row) => row.method === "POST")).toEqual([]);
});

test("an archived product cannot be used to add a unit", async () => {
  const templates = createFixtures.templates.map((template) =>
    template.id === 10
      ? { ...template, deleted_at: "2026-01-02T00:00:00.000Z" }
      : template,
  );
  const screen = await renderUnitForm({ fixtures: { templates } });

  await expect
    .element(
      screen.getByText(
        "Изделие в архиве. Восстановите его, чтобы добавить экземпляр.",
      ),
    )
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Сохранить" }))
    .not.toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Восстановить" }))
    .toBeInTheDocument();
});

test("one produced unit opens its view", async () => {
  const screen = await renderUnitForm();

  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .poll(() => screen.router.state.location.pathname)
    .toBe(unitPath("100"));
  await expect
    .element(screen.getByText("Экземпляр создан"))
    .toBeInTheDocument();
});

test("several produced units return to the product page", async () => {
  const screen = await renderUnitForm();
  await screen.getByLabelText("Количество экземпляров").fill("2");

  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .poll(() => screen.router.state.location.pathname)
    .toBe(productPath);
  await expect
    .element(screen.getByText("Создано экземпляров: 2"))
    .toBeInTheDocument();
  const request = screen.requests.find(
    (row) => row.method === "POST" && row.path === "/api/product/items/batch",
  );
  expect(request?.body).toMatchObject({ count: 2 });
});

test("reordering the proposed supplies reaches the request", async () => {
  const screen = await renderUnitForm();

  await screen
    .getByRole("button", { name: "Переместить поставку 2 выше" })
    .click();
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
  const body = request?.body as
    { materials: { supply_ids: number[] }[] } | undefined;
  expect(body?.materials[0]?.supply_ids).toEqual([201, 200]);
});

test("insufficient stock blocks submit and keeps the values", async () => {
  const supplies = createFixtures.supplies.map((supply) =>
    supply.id === 200 || supply.id === 201
      ? { ...supply, remaining_quantity: 1 }
      : supply,
  );
  const screen = await renderUnitForm({ fixtures: { supplies } });
  await screen.getByLabelText("Количество на экземпляр").nth(0).fill("3");
  await screen.getByLabelText("Заметки").fill("Важная заметка");

  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(screen.getByText("Недостаточно материала на выбранных поставках."))
    .toBeInTheDocument();
  await expect
    .element(screen.getByLabelText("Заметки"))
    .toHaveValue("Важная заметка");
  expect(screen.requests.filter((row) => row.method === "POST")).toEqual([]);
});

test("recording an existing unit posts full rows without supply UI", async () => {
  const screen = await renderUnitForm();

  await screen.getByRole("button", { name: "Добавить существующее" }).click();
  await expect
    .element(screen.getByLabelText("Поставка").nth(0))
    .not.toBeInTheDocument();
  await screen.getByLabelText("Всего использовано").nth(0).fill("1.5");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .poll(() => screen.router.state.location.pathname)
    .toBe(unitPath("99"));
  const request = screen.requests.find(
    (row) => row.method === "POST" && row.path === "/api/product/items",
  );
  expect(request?.body).toMatchObject({
    product_template_id: 10,
    mode: "record-existing",
    materials: [
      { material_variant_id: 100, actual_quantity: 1.5 },
      { material_variant_id: 101, actual_quantity: 4 },
    ],
  });
  const materials = (
    request?.body as { materials: Record<string, unknown>[] } | undefined
  )?.materials;
  expect(materials?.every((row) => !("supply_ids" in row))).toBe(true);
});

test("a server failure shows the inline error and keeps the values", async () => {
  const routes = createRoutes();
  routes["/api/product/items"] = {
    post: () => errorResponse(409, "Insufficient supply stock"),
  };
  const screen = await renderUnitForm({ routes });
  await screen.getByRole("button", { name: "Добавить существующее" }).click();
  await screen.getByLabelText("Заметки").fill("Важная заметка");

  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(screen.getByText("Недостаточно материала на выбранных поставках."))
    .toBeInTheDocument();
  await expect
    .element(screen.getByLabelText("Заметки"))
    .toHaveValue("Важная заметка");
  expect(screen.router.state.location.pathname).toBe(
    generatePath(pathsRouter.productUnitNew, { id: "10" }),
  );
});
