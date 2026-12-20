import {
  expect,
  test,
  type APIRequestContext,
  type Page,
} from "@playwright/test";

const api = `http://127.0.0.1:${process.env.BACKEND_PORT ?? "1200"}/api`;

interface IdRow {
  id: number;
}

interface VariantSeed {
  variantId: number;
  variantName: string;
}

const uid = (prefix: string) =>
  `${prefix} ${Date.now().toString(36)} ${Math.random().toString(36).slice(2, 6)}`;

async function post<T>(
  request: APIRequestContext,
  path: string,
  data: Record<string, unknown>,
): Promise<T> {
  const response = await request.post(`${api}/${path}`, { data });
  expect(response.ok()).toBeTruthy();
  return response.json() as Promise<T>;
}

async function stockQuantity(request: APIRequestContext, variantId: number) {
  const response = await request.get(
    `${api}/supply/stock/${String(variantId)}`,
  );
  expect(response.ok()).toBeTruthy();
  return ((await response.json()) as { quantity: number }).quantity;
}

async function itemCount(request: APIRequestContext) {
  const response = await request.get(`${api}/product/items`);
  expect(response.ok()).toBeTruthy();
  return ((await response.json()) as IdRow[]).length;
}

async function seedVariant(request: APIRequestContext): Promise<VariantSeed> {
  const type = await post<IdRow>(request, "material-type", {
    name: uid("Type"),
  });
  const material = await post<IdRow>(request, "material", {
    name: uid("Material"),
    material_type_id: type.id,
  });
  const variantName = uid("Variant");
  const variant = await post<IdRow>(request, "material-variant", {
    name: variantName,
    unit: "pieces",
    material_id: material.id,
  });
  return { variantId: variant.id, variantName };
}

async function seedProduct(
  request: APIRequestContext,
  variantId: number,
  quantity = 3,
) {
  const productName = uid("Product");
  const product = await post<IdRow>(request, "product/templates", {
    name: productName,
    materials: [{ material_variant_id: variantId, quantity }],
    expected_production_work_hours: 2,
  });
  return { productId: product.id, productName };
}

async function seedSupply(
  request: APIRequestContext,
  variantId: number,
  quantity: number,
) {
  const supplyName = uid("Supply");
  await post<IdRow[]>(request, "supply", {
    description: supplyName,
    items: [{ material_variant_id: variantId, quantity, purchase_price: 100 }],
  });
  return { supplyName };
}

async function seedExistingUnit(
  request: APIRequestContext,
  productId: number,
  variantId: number,
) {
  return post<IdRow>(request, "product/items", {
    product_template_id: productId,
    mode: "record-existing",
    actual_production_work_hours: 2,
    additional_cost: 0,
    materials: [{ material_variant_id: variantId, actual_quantity: 3 }],
  });
}

async function openCreateProduct(page: Page) {
  await page.goto("/products");
  await page.getByPlaceholder("Начать работу").click();
  await page.getByRole("option", { name: "Добавить изделие" }).click();
}

test("creates a product with a material row", async ({ page, request }) => {
  const { variantName } = await seedVariant(request);
  const name = uid("Product");

  await openCreateProduct(page);
  await page.getByLabel("Название").fill(name);
  await page.getByRole("button", { name: "Добавить материал" }).click();
  await page.getByLabel("Вариант").click();
  await page.getByRole("option", { name: new RegExp(variantName) }).click();
  await page.getByLabel("Количество").fill("5");
  await page.getByRole("button", { name: "Сохранить" }).click();

  await expect(page.getByRole("heading", { name, level: 1 })).toBeVisible();
  await expect(page.getByText("Изделие создано").first()).toBeVisible();
  await expect(page.getByText(variantName)).toBeVisible();
  await expect(page.getByText("5 шт")).toBeVisible();
});

test("making a unit consumes its supply and shows it on the unit view", async ({
  page,
  request,
}) => {
  const { variantId } = await seedVariant(request);
  const { productId, productName } = await seedProduct(request, variantId);
  const { supplyName } = await seedSupply(request, variantId, 10);
  const before = await stockQuantity(request, variantId);

  await page.goto(`/products/${String(productId)}`);
  await page.getByRole("button", { name: "Сделать" }).click();
  await expect(
    page.getByRole("heading", { name: "Новый экземпляр", level: 1 }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Сохранить" }).click();

  await expect(page).toHaveURL(/\/products\/units\/\d+$/);
  await expect(
    page.getByRole("heading", { name: productName, level: 1 }),
  ).toBeVisible();
  await expect(page.getByText(`${supplyName}: 3 шт`)).toBeVisible();
  expect(await stockQuantity(request, variantId)).toBe(before - 3);
});

test("recording an existing unit keeps stock and shows no cost", async ({
  page,
  request,
}) => {
  const { variantId } = await seedVariant(request);
  const { productId, productName } = await seedProduct(request, variantId);
  await seedSupply(request, variantId, 10);
  const before = await stockQuantity(request, variantId);

  await page.goto(`/products/new/${String(productId)}`);
  await page.getByRole("button", { name: "Добавить существующее" }).click();
  await expect(page.getByLabel("Поставка").first()).not.toBeVisible();
  await page.getByRole("button", { name: "Сохранить" }).click();

  await expect(page).toHaveURL(/\/products\/units\/\d+$/);
  await expect(
    page.getByRole("heading", { name: productName, level: 1 }),
  ).toBeVisible();
  await expect(page.getByText("Существующий")).toBeVisible();
  await expect(page.getByText("Стоимость не рассчитана")).toBeVisible();
  await expect(page.getByText("Поставка", { exact: false })).not.toBeVisible();
  expect(await stockQuantity(request, variantId)).toBe(before);
});

test("edits a unit's material quantity", async ({ page, request }) => {
  const { variantId } = await seedVariant(request);
  const { productId } = await seedProduct(request, variantId);
  const unit = await seedExistingUnit(request, productId, variantId);

  await page.goto(`/products/units/${String(unit.id)}`);
  await page.getByRole("button", { name: "Редактировать" }).click();
  await page.getByLabel("Всего использовано").fill("5");
  await page.getByRole("button", { name: "Сохранить" }).click();

  await expect(page.getByText("Экземпляр сохранён")).toBeVisible();
  await expect(page.getByText("5 шт", { exact: true })).toBeVisible();
});

test("deletes a unit and returns to its product", async ({ page, request }) => {
  const { variantId } = await seedVariant(request);
  const { productId, productName } = await seedProduct(request, variantId);
  const unit = await seedExistingUnit(request, productId, variantId);

  await page.goto(`/products/units/${String(unit.id)}`);
  await page
    .getByTestId("page-actions")
    .getByRole("button", { name: "Удалить" })
    .click();
  await page.getByRole("button", { name: "Да", exact: true }).click();

  await expect(page).toHaveURL(`/products/${String(productId)}`);
  await expect(
    page.getByRole("heading", { name: productName, level: 1 }),
  ).toBeVisible();
  await expect(page.getByText("Экземпляров пока нет")).toBeVisible();
});

test("insufficient supply stock blocks making a unit and keeps the values", async ({
  page,
  request,
}) => {
  const { variantId } = await seedVariant(request);
  const { productId } = await seedProduct(request, variantId);
  await seedSupply(request, variantId, 1);
  const before = await itemCount(request);

  await page.goto(`/products/new/${String(productId)}`);
  await page.getByLabel("Заметки").fill("Важная заметка");
  await page.getByRole("button", { name: "Сохранить" }).click();

  await expect(
    page.getByText("Недостаточно материала на выбранных поставках."),
  ).toBeVisible();
  await expect(page.getByLabel("Заметки")).toHaveValue("Важная заметка");
  await expect(page).toHaveURL(`/products/new/${String(productId)}`);
  expect(await itemCount(request)).toBe(before);
});
