import {
  expect,
  test,
  type APIRequestContext,
  type Page,
} from "@playwright/test";

const api = `http://127.0.0.1:${process.env.BACKEND_PORT ?? "1200"}/api`;
const suffix = Date.now().toString(36);
const typeName = `Wood ${suffix}`;
const materialName = `Oak ${suffix}`;
const variantName = `Oak plank ${suffix}`;
const secondVariantName = `Oak beam ${suffix}`;
const unitPicker = /Единица/;

interface CatalogVariant {
  id: number;
  name: string;
  unit: string;
}

interface SeedNames {
  typeName: string;
  materialName: string;
  variantName: string;
  secondVariantName: string;
}

const defaultNames: SeedNames = {
  typeName,
  materialName,
  variantName,
  secondVariantName,
};

async function seedVariants(
  request: APIRequestContext,
  names: SeedNames = defaultNames,
): Promise<CatalogVariant[]> {
  const type = await request.post(`${api}/material-type`, {
    data: { name: names.typeName },
  });
  expect(type.ok()).toBeTruthy();
  const typeId = (await type.json()).id as number;

  const material = await request.post(`${api}/material`, {
    data: { name: names.materialName, material_type_id: typeId },
  });
  expect(material.ok()).toBeTruthy();
  const materialId = (await material.json()).id as number;

  const variant = await request.post(`${api}/material-variant`, {
    data: {
      name: names.variantName,
      unit: "pieces",
      material_id: materialId,
    },
  });
  expect(variant.ok()).toBeTruthy();

  const secondVariant = await request.post(`${api}/material-variant`, {
    data: {
      name: names.secondVariantName,
      unit: "pieces",
      material_id: materialId,
    },
  });
  expect(secondVariant.ok()).toBeTruthy();

  return [
    (await variant.json()) as CatalogVariant,
    (await secondVariant.json()) as CatalogVariant,
  ];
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

async function commit(page: Page, label: string, name: string, index = 0) {
  const row = page.locator("section").nth(index);
  await row.getByLabel(label).click();
  await page.getByRole("option", { name }).click();
}

test("creates supplies in one batch through the UI and stocks reflect them", async ({
  page,
  request,
}) => {
  const [variant, secondVariant] = await seedVariants(request);
  if (!variant || !secondVariant)
    throw new Error("Expected two seeded variants");

  await page.goto("/materials");
  await page.getByPlaceholder("Начать работу").click();
  await page.getByText("Добавить поставку").click();

  await expect(page).toHaveURL("/materials/supply");
  await expect(
    page.getByRole("heading", { name: "Добавить поставку" }),
  ).toBeVisible();

  await commit(page, "Тип", typeName, 0);
  await commit(page, "Материал", materialName, 0);
  await commit(page, "Вариант", variantName, 0);
  await expect(
    page.getByRole("combobox", { name: unitPicker }).nth(0),
  ).toBeDisabled();

  await page.getByLabel("Количество").nth(0).fill("2");
  await page.getByLabel("Цена закупки, всего").nth(0).fill("500");

  await page.getByRole("button", { name: "Добавить строку" }).click();
  await commit(page, "Тип", typeName, 1);
  await commit(page, "Материал", materialName, 1);
  await commit(page, "Вариант", secondVariantName, 1);
  await page.getByLabel("Количество").nth(1).fill("3");
  await page.getByLabel("Цена закупки, всего").nth(1).fill("700");

  await page.getByRole("button", { name: "Сохранить" }).click();

  await expect(page).toHaveURL("/materials");
  await expect(page.getByText("Поставки созданы")).toBeVisible();

  const stock = await request.get(`${api}/supply/stock/${String(variant.id)}`);
  expect(stock.ok()).toBeTruthy();
  expect(await stock.json()).toMatchObject({ quantity: 2, unit: "pieces" });

  const secondStock = await request.get(
    `${api}/supply/stock/${String(secondVariant.id)}`,
  );
  expect(secondStock.ok()).toBeTruthy();
  expect(await secondStock.json()).toMatchObject({
    quantity: 3,
    unit: "pieces",
  });
});

test("shows the preselected variant photo in the supply row", async ({
  page,
  request,
}) => {
  const marker = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const [variant] = await seedVariants(request, {
    typeName: `Wood ${marker}`,
    materialName: `Oak ${marker}`,
    variantName: `Oak plank ${marker}`,
    secondVariantName: `Oak beam ${marker}`,
  });
  if (!variant) throw new Error("Expected a seeded variant");
  await putPhoto(request, variant.id);

  await page.goto(`/materials/supply?variant=${String(variant.id)}`);

  await expect(page.getByAltText("Фото варианта")).toBeVisible();
});

test("blocks saving when required fields are missing", async ({
  page,
  request,
}) => {
  await page.goto("/materials/supply");

  const suppliesBefore = await (await request.get(`${api}/supply`)).json();

  await page.getByRole("button", { name: "Сохранить" }).click();

  await expect(page.getByText("Выберите", { exact: true })).toBeVisible();
  await expect(page.getByText("Укажите количество")).toBeVisible();
  await expect(page.getByText("Укажите цену закупки")).toBeVisible();
  await expect(page).toHaveURL("/materials/supply");

  const suppliesAfter = await (await request.get(`${api}/supply`)).json();
  expect(suppliesAfter).toEqual(suppliesBefore);
});
