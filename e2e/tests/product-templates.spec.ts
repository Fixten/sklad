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

const uid = (prefix: string) =>
  `${prefix} ${Date.now().toString(36)} ${Math.random().toString(36).slice(2, 6)}`;

async function postRow(
  request: APIRequestContext,
  path: string,
  data: Record<string, unknown>,
): Promise<IdRow> {
  const response = await request.post(`${api}/${path}`, { data });
  expect(response.ok()).toBeTruthy();
  return response.json() as Promise<IdRow>;
}

async function seedCatalog(request: APIRequestContext) {
  const type = await postRow(request, "material-type", { name: uid("Type") });
  const material = await postRow(request, "material", {
    name: uid("Material"),
    material_type_id: type.id,
  });
  const piecesName = uid("Pieces");
  const metersName = uid("Meters");
  await postRow(request, "material-variant", {
    name: piecesName,
    unit: "pieces",
    material_id: material.id,
  });
  await postRow(request, "material-variant", {
    name: metersName,
    unit: "meters",
    material_id: material.id,
  });
  return { piecesName, metersName };
}

async function openCommandPaletteAction(page: Page, actionLabel: string) {
  await page.getByPlaceholder("Начать работу").click();
  await page.getByRole("option", { name: actionLabel }).click();
}

async function addMaterialRow(
  page: Page,
  index: number,
  variantName: string,
  quantity: string,
) {
  await page.getByRole("button", { name: "Добавить материал" }).click();
  await page.getByLabel("Вариант").nth(index).click();
  await page.getByRole("option", { name: new RegExp(variantName) }).click();
  await page.getByLabel("Количество").nth(index).fill(quantity);
}

async function createTemplate(
  page: Page,
  request: APIRequestContext,
  name = uid("Template"),
) {
  const { piecesName, metersName } = await seedCatalog(request);

  await page.goto("/products/templates");
  await openCommandPaletteAction(page, "Добавить шаблон");
  await page.getByLabel("Название").fill(name);
  await addMaterialRow(page, 0, piecesName, "5");
  await addMaterialRow(page, 1, metersName, "1.234");
  await page.getByRole("button", { name: "Сохранить" }).click();
  await expect(page.getByRole("heading", { name, level: 1 })).toBeVisible();

  return { name };
}

test("creates a product template with material rows", async ({
  page,
  request,
}) => {
  const name = uid("Template");
  await createTemplate(page, request, name);
  await expect(page.getByText("Шаблон создан").first()).toBeVisible();
});

test("duplicates a product template into a new prefilled form", async ({
  page,
  request,
}) => {
  const { name } = await createTemplate(page, request);

  await page.getByRole("button", { name: "Дублировать" }).click();

  await expect(page).toHaveURL("/products/templates/new");
  await expect(page.getByLabel("Название")).toHaveValue(`${name} (копия)`);
});

test("duplicates a product template from its card", async ({
  page,
  request,
}) => {
  const { name } = await createTemplate(page, request);

  await page.goto("/products/templates");
  const card = page
    .locator('[data-slot="card"]')
    .filter({ has: page.getByRole("link", { name }) });
  await card.getByRole("button", { name: "Дублировать" }).click();

  await expect(page).toHaveURL("/products/templates/new");
  await expect(page.getByLabel("Название")).toHaveValue(`${name} (копия)`);
});

test("edits expected production hours", async ({ page, request }) => {
  await createTemplate(page, request);

  await page.getByRole("button", { name: "Редактировать" }).click();
  await page.getByLabel("Ожидаемые часы производства").fill("2.5");
  await page.getByRole("button", { name: "Сохранить" }).click();

  await expect(page.getByText("Шаблон сохранён")).toBeVisible();
  await expect(page.getByText("2.5")).toBeVisible();
});

test("deletes an unreferenced product template", async ({ page, request }) => {
  await createTemplate(page, request);

  await page
    .getByTestId("page-actions")
    .getByRole("button", { name: "Удалить" })
    .click();
  await page.getByRole("button", { name: "Да", exact: true }).click();

  await expect(page.getByText("Удалено")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Шаблоны изделий", level: 1 }),
  ).toBeVisible();
});

test("search filters templates by name", async ({ page, request }) => {
  const { name } = await createTemplate(page, request);

  await page.goto("/products/templates");
  await page.getByLabel("Поиск").fill(name);
  await expect(page.getByRole("link", { name })).toBeVisible();
});

test("opens a template detail page directly under the migrated path", async ({
  page,
  request,
}) => {
  const name = uid("Template");
  const template = await postRow(request, "product/templates", { name });

  await page.goto(`/products/templates/${String(template.id)}`);

  await expect(page.getByRole("heading", { name, level: 1 })).toBeVisible();
});
