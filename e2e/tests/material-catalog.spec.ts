import {
  expect,
  test,
  type APIRequestContext,
  type Page,
} from "@playwright/test";

const api = `http://127.0.0.1:${process.env.BACKEND_PORT ?? "1200"}/api`;

interface Row {
  id: number;
}

const uid = (prefix: string) =>
  `${prefix} ${Date.now().toString(36)} ${Math.random().toString(36).slice(2, 6)}`;

const pngBytes = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);

async function postRow(
  request: APIRequestContext,
  path: string,
  data: Record<string, unknown>,
): Promise<Row> {
  const response = await request.post(`${api}/${path}`, { data });
  expect(response.ok()).toBeTruthy();
  return response.json() as Promise<Row>;
}

async function putPhoto(request: APIRequestContext, variantId: number) {
  const response = await request.put(
    `${api}/material-variant/photo/${String(variantId)}`,
    {
      headers: { "Content-Type": "image/png" },
      data: Buffer.from("photo bytes"),
    },
  );
  expect(response.ok()).toBeTruthy();
}

async function postSupply(
  request: APIRequestContext,
  data: Record<string, unknown>,
): Promise<Row> {
  const { supplier_id, description, ...item } = data;
  const response = await request.post(`${api}/supply`, {
    data: {
      ...(supplier_id !== undefined ? { supplier_id } : {}),
      ...(description !== undefined ? { description } : {}),
      items: [item],
    },
  });
  expect(response.ok()).toBeTruthy();
  const rows = (await response.json()) as Row[];
  return rows[0]!;
}

const searchField = (page: Page) =>
  page.locator('input[placeholder="Найти..."]');

async function selectLevel(page: Page, label: string) {
  await page.getByRole("combobox", { name: "Уровень" }).click();
  await page.getByRole("option", { name: label }).click();
}

async function pickOption(page: Page, label: string, option: string) {
  await page.getByLabel(label).click();
  await page.getByRole("option", { name: option }).click();
}

async function selectCommandAction(page: Page, label: string) {
  await page.getByPlaceholder("Начать работу").click();
  await page.getByRole("option", { name: label }).click();
}

async function seedCatalog(request: APIRequestContext) {
  const typeName = uid("Type");
  const materialName = uid("Material");
  const otherMaterialName = uid("Other");
  const variantName = uid("Variant");
  const type = await postRow(request, "material-type", { name: typeName });
  const material = await postRow(request, "material", {
    name: materialName,
    material_type_id: type.id,
  });
  const otherMaterial = await postRow(request, "material", {
    name: otherMaterialName,
    material_type_id: type.id,
  });
  const variant = await postRow(request, "material-variant", {
    name: variantName,
    unit: "pieces",
    material_id: material.id,
  });
  return {
    type: { ...type, name: typeName },
    material: { ...material, name: materialName },
    otherMaterial: { ...otherMaterial, name: otherMaterialName },
    variant: { ...variant, name: variantName },
  };
}

test("search filters materials by variant name", async ({ page, request }) => {
  const { material, otherMaterial, variant } = await seedCatalog(request);

  await page.goto("/materials");
  await searchField(page).fill(variant.name);
  await expect(page.getByRole("link", { name: material.name })).toBeVisible();
  await expect(
    page.getByRole("link", { name: otherMaterial.name }),
  ).toHaveCount(0);
});

test("material detail shows linked variants", async ({ page, request }) => {
  const { material, variant } = await seedCatalog(request);

  await page.goto(`/materials/material/${String(material.id)}`);
  await expect(
    page.getByRole("heading", { name: `Материал ${material.name}`, level: 1 }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: variant.name })).toBeVisible();
});

test("shows a variant photo on its page", async ({ page, request }) => {
  const { variant } = await seedCatalog(request);
  await putPhoto(request, variant.id);

  await page.goto(`/materials/variant/${String(variant.id)}`);

  await expect(page.getByAltText("Фото варианта")).toBeVisible();
});

test("applies a variant photo from a link", async ({ page, request }) => {
  const type = await postRow(request, "material-type", { name: uid("Type") });
  const materialName = uid("Material");
  await postRow(request, "material", {
    name: materialName,
    material_type_id: type.id,
  });
  const variantName = uid("Variant");

  await page.route("https://images.example.test/cat.png", (route) =>
    route.fulfill({
      status: 200,
      headers: {
        "Content-Type": "image/png",
        "Access-Control-Allow-Origin": "*",
      },
      body: pngBytes,
    }),
  );

  await page.goto("/materials");
  await selectCommandAction(page, "Добавить вариант");
  await page.getByLabel("Название").fill(variantName);
  await page.getByRole("combobox", { name: "Единица" }).click();
  await page.getByRole("option", { name: "штука" }).click();
  await pickOption(page, "Материал", materialName);
  await page
    .getByLabel("Ссылка на изображение")
    .fill("https://images.example.test/cat.png");
  await page.getByRole("button", { name: "Сохранить" }).click();

  await expect(
    page.getByRole("heading", { name: `Вариант ${variantName}`, level: 1 }),
  ).toBeVisible();
  await expect(page.getByAltText("Фото варианта")).toBeVisible();
});

test("variant supply action preselects catalog fields", async ({
  page,
  request,
}) => {
  const { type, material, variant } = await seedCatalog(request);

  await page.goto("/materials");
  await selectLevel(page, "Варианты");
  await searchField(page).fill(variant.name);
  await page.getByRole("button", { name: "Добавить поставку" }).click();

  await expect(page).toHaveURL(
    `/materials/supply?variant=${String(variant.id)}`,
  );
  const row = page.locator("section").first();
  await expect(row.getByLabel("Тип", { exact: true })).toHaveValue(type.name);
  await expect(row.getByLabel("Материал", { exact: true })).toHaveValue(
    material.name,
  );
  await expect(row.getByLabel("Вариант", { exact: true })).toHaveValue(
    variant.name,
  );
  await expect(row.getByRole("combobox", { name: /Единица/ })).toContainText(
    "штука",
  );
});

test("variant edit renames variant and keeps unit read-only", async ({
  page,
  request,
}) => {
  const { variant } = await seedCatalog(request);
  await postSupply(request, {
    quantity: 2,
    purchase_price: 100,
    material_variant_id: variant.id,
  });
  const renamedVariant = uid("Renamed");

  await page.goto(`/materials/variant/${String(variant.id)}`);
  await page.getByRole("button", { name: "Редактировать" }).click();
  await expect(page.getByText("Единицу нельзя изменить")).toBeVisible();
  await expect(page.getByRole("combobox", { name: "Единица" })).toBeDisabled();

  await page.getByLabel("Название").fill(renamedVariant);
  await page.getByRole("button", { name: "Сохранить" }).click();

  await expect(
    page.getByRole("heading", { name: `Вариант ${renamedVariant}`, level: 1 }),
  ).toBeVisible();
  await expect(page.getByText("Единица: штука")).toBeVisible();
});

test("creates a material type from command palette", async ({ page }) => {
  const typeName = uid("Type");

  await page.goto("/materials");
  await selectCommandAction(page, "Добавить тип");
  await page.getByLabel("Название").fill(typeName);
  await page.getByRole("button", { name: "Сохранить" }).click();

  await expect(
    page.getByRole("heading", { name: `Тип ${typeName}`, level: 1 }),
  ).toBeVisible();
});

test("creates a material from command palette", async ({ page, request }) => {
  const typeName = uid("Type");
  await postRow(request, "material-type", { name: typeName });
  const materialName = uid("Material");

  await page.goto("/materials");
  await selectCommandAction(page, "Добавить материал");
  await page.getByLabel("Название").fill(materialName);
  await pickOption(page, "Тип", typeName);
  await page.getByRole("button", { name: "Сохранить" }).click();

  await expect(
    page.getByRole("heading", { name: `Материал ${materialName}`, level: 1 }),
  ).toBeVisible();
});

test("creates a material variant from command palette", async ({
  page,
  request,
}) => {
  const type = await postRow(request, "material-type", { name: uid("Type") });
  const materialName = uid("Material");
  await postRow(request, "material", {
    name: materialName,
    material_type_id: type.id,
  });
  const variantName = uid("Variant");

  await page.goto("/materials");
  await selectCommandAction(page, "Добавить вариант");
  await page.getByLabel("Название").fill(variantName);
  await page.getByRole("combobox", { name: "Единица" }).click();
  await page.getByRole("option", { name: "штука" }).click();
  await pickOption(page, "Материал", materialName);
  await page.getByRole("button", { name: "Сохранить" }).click();

  await expect(
    page.getByRole("heading", { name: `Вариант ${variantName}`, level: 1 }),
  ).toBeVisible();
});

test("deleting a variant removes it from catalog", async ({
  page,
  request,
}) => {
  const { variant } = await seedCatalog(request);

  await page.goto(`/materials/variant/${String(variant.id)}`);
  await page
    .getByTestId("page-actions")
    .getByRole("button", { name: "Удалить" })
    .click();
  await expect(
    page.getByText("Если запись используется, она будет скрыта, а не удалена."),
  ).toBeVisible();
  await page.getByRole("button", { name: "Да", exact: true }).click();

  await expect(page.getByText("Удалено").first()).toBeVisible();
  await expect(page).toHaveURL("/materials");
  await selectLevel(page, "Варианты");
  await searchField(page).fill(variant.name);
  await expect(page.getByText("Каталог пуст")).toBeVisible();
});

test("deleting a used type hides it and allows restore", async ({
  page,
  request,
}) => {
  const { type } = await seedCatalog(request);

  await page.goto("/materials");
  await selectLevel(page, "Типы");
  await searchField(page).fill(type.name);
  await page.getByRole("button", { name: "Удалить" }).click();
  await page.getByRole("button", { name: "Да", exact: true }).click();
  await expect(page.getByText("Удалено").first()).toBeVisible();

  await page.getByRole("button", { name: "Показать скрытые" }).click();
  await expect(page.getByText("Скрыто")).toBeVisible();
  await page.getByRole("button", { name: "Восстановить" }).click();
  await expect(page.getByText("Скрыто")).toHaveCount(0);
  await expect(page.getByRole("link", { name: type.name })).toBeVisible();
});

test("creating material with hidden duplicate name shows restore prompt", async ({
  page,
  request,
}) => {
  const { type, material } = await seedCatalog(request);
  const hidden = await request.delete(`${api}/material/${String(material.id)}`);
  expect(hidden.ok()).toBeTruthy();

  await page.goto("/materials");
  await selectCommandAction(page, "Добавить материал");
  await page.getByLabel("Название").fill(material.name);
  await pickOption(page, "Тип", type.name);
  await page.getByRole("button", { name: "Сохранить" }).click();

  await expect(
    page.getByText("Скрыто, восстановите, чтобы продолжить."),
  ).toBeVisible();
  await expect(page.getByLabel("Название")).toHaveValue(material.name);
});
