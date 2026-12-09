import { expect, test, type APIRequestContext } from "@playwright/test";

const api = `http://127.0.0.1:${process.env.BACKEND_PORT ?? "1200"}/api`;

interface IdRow {
  id: number;
}

interface ItemRow extends IdRow {
  materials: { consumptions: IdRow[] }[];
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

async function getItems(request: APIRequestContext): Promise<ItemRow[]> {
  const response = await request.get(`${api}/product/items`);
  expect(response.ok()).toBeTruthy();
  return response.json() as Promise<ItemRow[]>;
}

async function seedFixture(request: APIRequestContext) {
  const suffix = uid("f");
  const type = await post<IdRow>(request, "material-type", {
    name: `Type ${suffix}`,
  });
  const material = await post<IdRow>(request, "material", {
    name: `Material ${suffix}`,
    material_type_id: type.id,
  });
  const variant = await post<IdRow>(request, "material-variant", {
    name: `Variant ${suffix}`,
    unit: "pieces",
    material_id: material.id,
  });
  const templateName = `Template ${suffix}`;
  const template = await post<IdRow>(request, "product/templates", {
    name: templateName,
    materials: [{ material_variant_id: variant.id, quantity: 3 }],
    expected_production_work_hours: 2,
  });
  return { templateId: template.id, templateName, variantId: variant.id };
}

async function seedSupply(
  request: APIRequestContext,
  variantId: number,
  quantity: number,
) {
  const description = uid("Supply");
  const rows = await post<IdRow[]>(request, "supply", {
    description,
    items: [{ material_variant_id: variantId, quantity, purchase_price: 100 }],
  });
  return { id: rows[0]!.id, description };
}

async function stockQuantity(request: APIRequestContext, variantId: number) {
  const response = await request.get(
    `${api}/supply/stock/${String(variantId)}`,
  );
  expect(response.ok()).toBeTruthy();
  return ((await response.json()) as { quantity: number }).quantity;
}

test("products list shows the empty state when no items are recorded", async ({
  page,
  request,
}) => {
  for (const item of await getItems(request)) {
    const response = await request.delete(
      `${api}/product/items/${String(item.id)}`,
    );
    expect(response.ok()).toBeTruthy();
  }

  await page.goto("/products");

  await expect(
    page.getByRole("heading", { name: "Изделия", level: 1 }),
  ).toBeVisible();
  await expect(page.getByText("Изделий пока нет")).toBeVisible();
});

test("products list shows a recorded item with its status", async ({
  page,
  request,
}) => {
  const { templateId, templateName, variantId } = await seedFixture(request);
  await post<IdRow>(request, "product/items", {
    mode: "record-existing",
    product_template_id: templateId,
    actual_production_work_hours: 2,
    additional_cost: 0,
    materials: [{ material_variant_id: variantId, actual_quantity: 3 }],
  });

  await page.goto("/products");

  const card = page
    .locator('[data-slot="card"]')
    .filter({ has: page.getByRole("link", { name: templateName }) });
  await expect(card).toBeVisible();
  await expect(card.getByText("In stock")).toBeVisible();
});

test("creating a produced item from the UI reduces supply stock", async ({
  page,
  request,
}) => {
  const { templateName, variantId } = await seedFixture(request);
  const supply = await seedSupply(request, variantId, 10);
  const before = await stockQuantity(request, variantId);

  await page.goto("/products/new");
  await page.getByLabel("Шаблон").click();
  await page.getByRole("option", { name: templateName }).click();
  await page.getByLabel("Поставка").click();
  await page.getByRole("option", { name: supply.description }).click();
  await page.getByRole("button", { name: "Сохранить" }).click();

  await expect(
    page.getByRole("heading", { name: templateName, level: 1 }),
  ).toBeVisible();
  expect(await stockQuantity(request, variantId)).toBe(before - 3);
});

test("recording an existing item from the UI leaves stock and cost unchanged", async ({
  page,
  request,
}) => {
  const { templateName, variantId } = await seedFixture(request);
  await seedSupply(request, variantId, 10);
  const before = await stockQuantity(request, variantId);

  await page.goto("/products/new");
  await page.getByRole("combobox", { name: "Способ создания" }).click();
  await page.getByRole("option", { name: "Записать существующее" }).click();
  await page.getByLabel("Шаблон").click();
  await page.getByRole("option", { name: templateName }).click();
  await page.getByRole("button", { name: "Сохранить" }).click();

  await expect(page.getByText("Стоимость не рассчитана")).toBeVisible();
  expect(await stockQuantity(request, variantId)).toBe(before);
});

test("batch create makes independent items from one shared supply pool", async ({
  page,
  request,
}) => {
  const { templateName, variantId } = await seedFixture(request);
  const supply = await seedSupply(request, variantId, 10);
  const before = await getItems(request);
  const stockBefore = await stockQuantity(request, variantId);

  await page.goto("/products/new");
  await page.getByLabel("Шаблон").click();
  await page.getByRole("option", { name: templateName }).click();
  await page.getByRole("button", { name: "Партия" }).click();
  await page.getByLabel("Количество изделий").fill("3");
  await page.getByLabel("Поставка").click();
  await page.getByRole("option", { name: supply.description }).click();
  await page.getByRole("button", { name: "Сохранить" }).click();

  await expect(page.getByText("Создано изделий: 3")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Изделия", level: 1 }),
  ).toBeVisible();
  const beforeIds = new Set(before.map((item) => item.id));
  const created = (await getItems(request)).filter(
    (item) => !beforeIds.has(item.id),
  );
  expect(created).toHaveLength(3);
  expect(
    created.every((item) => item.materials[0]?.consumptions.length === 1),
  ).toBe(true);
  expect(await stockQuantity(request, variantId)).toBe(stockBefore - 9);
});

test("edits a produced item from its detail page", async ({
  page,
  request,
}) => {
  const { templateId, variantId } = await seedFixture(request);
  const supply = await seedSupply(request, variantId, 10);
  const item = await post<IdRow>(request, "product/items", {
    mode: "produce",
    product_template_id: templateId,
    actual_production_work_hours: 2,
    additional_cost: 0,
    materials: [
      {
        material_variant_id: variantId,
        actual_quantity: 3,
        supply_ids: [supply.id],
      },
    ],
  });

  await page.goto(`/products/${String(item.id)}`);
  await page.getByRole("button", { name: "Редактировать" }).click();
  await page.getByLabel("Количество", { exact: true }).fill("5");
  await page.getByRole("button", { name: "Сохранить" }).click();

  await expect(page.getByText("Изделие сохранено")).toBeVisible();
  await expect(page.getByText("5 шт", { exact: true })).toBeVisible();
});

test("deletes a recorded item with material rows after confirmation", async ({
  page,
  request,
}) => {
  const { templateId, templateName, variantId } = await seedFixture(request);
  const item = await post<IdRow>(request, "product/items", {
    mode: "record-existing",
    product_template_id: templateId,
    actual_production_work_hours: 2,
    additional_cost: 0,
    materials: [{ material_variant_id: variantId, actual_quantity: 3 }],
  });
  const created = (await getItems(request)).find((row) => row.id === item.id);
  expect(created?.materials).toHaveLength(1);
  expect(created?.materials[0]?.consumptions).toEqual([]);

  await page.goto(`/products/${String(item.id)}`);
  await page
    .getByTestId("page-actions")
    .getByRole("button", { name: "Удалить" })
    .click();
  await expect(
    page.getByText(
      "Запись удаляется навсегда. Используйте удаление только для изделий, внесённых по ошибке.",
    ),
  ).toBeVisible();
  await page.getByRole("button", { name: "Да", exact: true }).click();

  await expect(
    page.getByRole("heading", { name: "Изделия", level: 1 }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: templateName })).toHaveCount(0);
});
