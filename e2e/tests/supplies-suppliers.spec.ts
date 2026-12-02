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

interface VariantRow extends IdRow {
  name: string;
  unit: "pieces" | "meters";
  material_id: number;
}

interface SupplierRow extends IdRow {
  name: string;
}

async function post<T>(
  request: APIRequestContext,
  path: string,
  data: Record<string, unknown>,
): Promise<T> {
  const response = await request.post(`${api}/${path}`, { data });
  expect(response.ok()).toBeTruthy();
  return response.json() as Promise<T>;
}

async function seedCatalog(request: APIRequestContext, suffix: string) {
  const type = await post<IdRow>(request, "material-type", {
    name: `Type ${suffix}`,
  });
  const material = await post<IdRow>(request, "material", {
    name: `Material ${suffix}`,
    material_type_id: type.id,
  });
  const otherMaterial = await post<IdRow>(request, "material", {
    name: `Material B ${suffix}`,
    material_type_id: type.id,
  });
  const variant = await post<VariantRow>(request, "material-variant", {
    name: `Variant ${suffix}`,
    unit: "meters",
    material_id: material.id,
  });
  const otherVariant = await post<VariantRow>(request, "material-variant", {
    name: `Variant B ${suffix}`,
    unit: "pieces",
    material_id: otherMaterial.id,
  });
  return { type, material, otherMaterial, variant, otherVariant };
}

async function seedSupplier(request: APIRequestContext, suffix: string) {
  return post<SupplierRow>(request, "supplier", {
    name: `Supplier ${suffix}`,
    description: `Desc ${suffix}`,
    contact: `Contact ${suffix}`,
    url: "https://example.test/supplier",
  });
}

async function seedSupply(
  request: APIRequestContext,
  data: Record<string, unknown>,
) {
  return post<IdRow>(request, "supply", data);
}

async function pickOption(page: Page, label: string, option: string) {
  const field = page.getByLabel(label);
  await field.click();
  await field.clear();
  await page.getByRole("option", { name: option, exact: true }).click();
}

test("supplies list filters by variant, searches, and preselects create", async ({
  page,
  request,
}) => {
  const suffix = Date.now().toString(36);
  const { type, material, otherMaterial, variant, otherVariant } =
    await seedCatalog(request, suffix);
  const supplier = await seedSupplier(request, suffix);
  const otherSupplier = await post<SupplierRow>(request, "supplier", {
    name: `Supplier B ${suffix}`,
  });

  await seedSupply(request, {
    quantity: 4.5,
    purchase_price: 450,
    material_variant_id: variant.id,
    supplier_id: supplier.id,
    description: `Floor boards ${suffix}`,
    url: "https://example.test/floor",
  });
  await seedSupply(request, {
    quantity: 10,
    purchase_price: 100,
    material_variant_id: otherVariant.id,
    supplier_id: otherSupplier.id,
    description: `Screws ${suffix}`,
  });

  await page.goto("/materials/supplies");
  await expect(page.getByRole("heading", { name: "Поставки" })).toBeVisible();
  await expect(page.getByText(`Floor boards ${suffix}`)).toBeVisible();
  await expect(page.getByText(`Screws ${suffix}`)).toBeVisible();

  const search = page.getByLabel("Поиск");
  await search.fill(supplier.name.toUpperCase());
  await expect(page.getByText(`Floor boards ${suffix}`)).toBeVisible();
  await expect(page.getByText(`Screws ${suffix}`)).toHaveCount(0);

  await search.fill(otherVariant.name.toLowerCase());
  await expect(page.getByText(`Screws ${suffix}`)).toBeVisible();
  await expect(page.getByText(`Floor boards ${suffix}`)).toHaveCount(0);

  await search.fill("");
  await page.goto(`/materials/supplies?variant=${String(variant.id)}`);
  await expect(
    page.getByRole("heading", { name: `Поставки — ${variant.name}` }),
  ).toBeVisible();
  await expect(page.getByText("Остаток: 4.5 м", { exact: true })).toBeVisible();
  await expect(page.getByText(`Floor boards ${suffix}`)).toBeVisible();
  await expect(page.getByText(`Screws ${suffix}`)).toHaveCount(0);

  await page.getByRole("link", { name: "Все поставки" }).click();
  await expect(page).toHaveURL("/materials/supplies");
  await expect(page.getByText(`Screws ${suffix}`)).toBeVisible();

  await page.goto(`/materials/supplies?variant=${String(variant.id)}`);
  await page
    .getByTestId("page-actions")
    .getByRole("button", { name: "Добавить поставку" })
    .click();
  await expect(page).toHaveURL(
    `/materials/supply?variant=${String(variant.id)}`,
  );
  await expect(page.getByLabel("Тип")).toHaveValue(`Type ${suffix}`);
  await expect(page.getByLabel("Материал")).toHaveValue(`Material ${suffix}`);
  await expect(page.getByLabel("Вариант")).toHaveValue(variant.name);
});

test("supply detail shows data, edits, and retargets", async ({
  page,
  request,
}) => {
  const suffix = Date.now().toString(36);
  const { variant, otherVariant } = await seedCatalog(request, suffix);
  const supplier = await seedSupplier(request, suffix);
  const supply = await seedSupply(request, {
    quantity: 4.5,
    purchase_price: 450,
    material_variant_id: variant.id,
    supplier_id: supplier.id,
    description: `Original ${suffix}`,
    url: "https://example.test/original",
  });

  await page.goto(`/materials/supplies/${String(supply.id)}`);
  await expect(
    page.getByRole("heading", { name: variant.name, level: 1 }),
  ).toBeVisible();
  await expect(page.getByText(`Original ${suffix}`)).toBeVisible();
  await expect(
    page.getByText("Количество: 4.5 м · Остаток: 4.5 м"),
  ).toBeVisible();
  await expect(page.getByText("Цена за единицу: 100 ₽ / м")).toBeVisible();
  await expect(page.getByText("Цена закупки, всего: 450 ₽")).toBeVisible();
  await expect(page.getByText(`Поставщик: ${supplier.name}`)).toBeVisible();
  await expect(page.getByRole("link", { name: "Ссылка" })).toHaveAttribute(
    "href",
    "https://example.test/original",
  );

  await page
    .getByTestId("page-actions")
    .getByRole("button", { name: "Редактировать" })
    .click();
  await page.getByLabel("Количество").fill("5");
  await page.getByLabel("Цена закупки, всего").fill("600");
  await page.getByLabel("Описание").fill(`Edited ${suffix}`);
  await page.getByRole("button", { name: "Сохранить" }).click();

  await expect(page.getByText("Поставка сохранена")).toBeVisible();
  await expect(page.getByText(`Edited ${suffix}`)).toBeVisible();
  await expect(page.getByText("Количество: 5 м · Остаток: 5 м")).toBeVisible();
  await expect(page.getByText("Цена за единицу: 120 ₽ / м")).toBeVisible();

  await page
    .getByTestId("page-actions")
    .getByRole("button", { name: "Редактировать" })
    .click();
  await pickOption(page, "Вариант", otherVariant.name);
  await page.getByLabel("Количество").fill("7");
  await page.getByLabel("Цена закупки, всего").fill("700");
  await page.getByRole("button", { name: "Сохранить" }).click();

  await expect(page.getByText("Поставка сохранена").first()).toBeVisible();
  await expect(
    page.getByText(`Поставка перенесена в «${otherVariant.name}»`),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: otherVariant.name, level: 1 }),
  ).toBeVisible();
  await expect(
    page.getByText("Количество: 7 шт · Остаток: 7 шт"),
  ).toBeVisible();
  await expect(page).toHaveURL(`/materials/supplies/${String(supply.id)}`);
});

test("supply delete shows toast and removes hard-deleted item", async ({
  page,
  request,
}) => {
  const suffix = Date.now().toString(36);
  const { variant } = await seedCatalog(request, suffix);
  const supply = await seedSupply(request, {
    quantity: 2,
    purchase_price: 100,
    material_variant_id: variant.id,
    description: `Delete me ${suffix}`,
  });

  await page.goto(`/materials/supplies/${String(supply.id)}`);
  await page
    .getByTestId("page-actions")
    .getByRole("button", { name: "Удалить" })
    .click();
  await expect(
    page.getByText("Если запись используется, она будет скрыта, а не удалена."),
  ).toBeVisible();
  await page.getByRole("button", { name: "Да", exact: true }).click();
  await expect(page.getByText("Удалено").first()).toBeVisible();
  await expect(page).toHaveURL("/materials/supplies");

  await page.getByLabel("Поиск").fill(`Delete me ${suffix}`);
  await expect(page.getByText("Поставок нет")).toBeVisible();

  const response = await request.get(`${api}/supply/${String(supply.id)}`);
  expect(response.status()).toBe(404);
});

test("supplier management supports create, edit, search, hide, restore, and preselect", async ({
  page,
  request,
}) => {
  const suffix = Date.now().toString(36);
  const hiddenSupplier = await seedSupplier(request, `hidden-${suffix}`);
  const { variant } = await seedCatalog(request, suffix);
  await seedSupply(request, {
    quantity: 1,
    purchase_price: 10,
    material_variant_id: variant.id,
    supplier_id: hiddenSupplier.id,
  });

  await page.goto("/materials/suppliers");
  await expect(page.getByRole("heading", { name: "Поставщики" })).toBeVisible();

  await page
    .getByTestId("page-actions")
    .getByRole("button", { name: "Добавить поставщика" })
    .click();
  await expect(page).toHaveURL("/materials/suppliers/new");
  await page.getByLabel("Название").fill(`Acme ${suffix}`);
  await page.getByLabel("Описание").fill(`Metals ${suffix}`);
  await page.getByLabel("Контакт").fill(`+1 ${suffix}`);
  await page.getByLabel("Ссылка").fill("https://example.test/acme");
  await page.getByRole("button", { name: "Сохранить" }).click();

  await expect(page.getByText("Поставщик создан")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: `Acme ${suffix}`, level: 1 }),
  ).toBeVisible();
  await expect(page.getByText(`Metals ${suffix}`)).toBeVisible();

  await page
    .getByTestId("page-actions")
    .getByRole("button", { name: "Редактировать" })
    .click();
  await page.getByLabel("Описание").fill(`Metals edited ${suffix}`);
  await page.getByRole("button", { name: "Сохранить" }).click();
  await expect(page.getByText("Поставщик сохранён")).toBeVisible();
  await expect(page.getByText(`Metals edited ${suffix}`)).toBeVisible();

  await page
    .getByTestId("page-actions")
    .getByRole("button", { name: "Добавить поставку" })
    .click();
  await expect(page).toHaveURL(/\/materials\/supply\?supplier=\d+/);
  await expect(page.getByLabel("Поставщик", { exact: true })).toHaveValue(
    `Acme ${suffix}`,
  );

  await page.goto("/materials/suppliers");
  await page.getByLabel("Поиск").fill(`acme ${suffix}`);
  await expect(
    page.getByRole("link", { name: `Acme ${suffix}` }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: hiddenSupplier.name }),
  ).toHaveCount(0);

  await page.getByLabel("Поиск").fill("");
  const hiddenCard = page.locator('[data-slot="card"]', {
    has: page.getByRole("link", { name: hiddenSupplier.name }),
  });
  await hiddenCard.getByRole("button", { name: "Удалить" }).click();
  await page.getByRole("button", { name: "Да", exact: true }).click();
  await expect(page.getByText("Удалено").first()).toBeVisible();

  await page.getByRole("button", { name: "Показать скрытые" }).click();
  const restoredCard = page.locator('[data-slot="card"]', {
    has: page.getByRole("link", { name: hiddenSupplier.name }),
  });
  await expect(restoredCard.getByText("Скрыто")).toBeVisible();
  await restoredCard.getByRole("button", { name: "Восстановить" }).click();
  await expect(page.getByText("Восстановлено")).toBeVisible();
  await expect(
    page.getByRole("link", { name: hiddenSupplier.name }),
  ).toBeVisible();
});
