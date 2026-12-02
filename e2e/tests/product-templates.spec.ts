import {
  expect,
  test,
  type APIRequestContext,
  type Page,
} from "@playwright/test";

const api = `http://127.0.0.1:${process.env.BACKEND_PORT ?? "1200"}/api`;
const suffix = Date.now().toString(36);
const typeName = `TemplateWood ${suffix}`;
const materialName = `TemplateOak ${suffix}`;
const variantPiecesName = `TemplatePlankPieces ${suffix}`;
const variantMetersName = `TemplatePlankMeters ${suffix}`;
const templateName = `Template ${suffix}`;
const duplicatedTemplateName = `${templateName} (копия)`;

interface IdRow {
  id: number;
}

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
  const type = await postRow(request, "material-type", { name: typeName });
  const material = await postRow(request, "material", {
    name: materialName,
    material_type_id: type.id,
  });
  const variantPieces = await postRow(request, "material-variant", {
    name: variantPiecesName,
    unit: "pieces",
    material_id: material.id,
  });
  const variantMeters = await postRow(request, "material-variant", {
    name: variantMetersName,
    unit: "meters",
    material_id: material.id,
  });

  return { type, material, variantPieces, variantMeters };
}

async function openCommandPaletteAction(page: Page, actionLabel: string) {
  await page.getByPlaceholder("Начать работу").click();
  await page.getByRole("option", { name: actionLabel }).click();
}

test("product template flow", async ({ page, request }) => {
  const { variantPieces, variantMeters } = await seedCatalog(request);

  await page.goto("/products");
  await expect(
    page.getByRole("heading", { name: "Шаблоны изделий" }),
  ).toBeVisible();

  await openCommandPaletteAction(page, "Добавить шаблон");
  await expect(page).toHaveURL("/products/template/new");

  await page.getByLabel("Название").fill(templateName);
  await page.getByLabel("Описание", { exact: true }).fill("Test description");

  // Add first material row (pieces)
  await page.getByRole("button", { name: "Добавить материал" }).click();
  await page.getByLabel("Вариант").first().click();
  await page
    .getByRole("option", { name: new RegExp(variantPiecesName) })
    .click();
  await page.getByLabel("Количество").first().fill("5");

  // Add second material row (meters, 3 decimal places)
  await page.getByRole("button", { name: "Добавить материал" }).click();
  await page.getByLabel("Вариант").nth(1).click();
  await page
    .getByRole("option", { name: new RegExp(variantMetersName) })
    .click();
  await page.getByLabel("Количество").nth(1).fill("1.234");

  await page.getByRole("button", { name: "Сохранить" }).click();
  await expect(page.getByText("Шаблон создан").first()).toBeVisible();
  await expect(
    page.getByRole("heading", { name: templateName, level: 1 }),
  ).toBeVisible();

  // Duplicate
  await page.getByRole("button", { name: "Дублировать" }).click();
  await expect(page).toHaveURL("/products/template/new");
  await expect(page.getByLabel("Название")).toHaveValue(duplicatedTemplateName);
  await page.getByRole("button", { name: "Сохранить" }).click();
  await expect(page.getByText("Шаблон создан").last()).toBeVisible();
  await expect(
    page.getByRole("heading", { name: duplicatedTemplateName, level: 1 }),
  ).toBeVisible();

  // Edit hours
  await page.getByRole("button", { name: "Редактировать" }).click();
  await page.getByLabel("Ожидаемые часы производства").fill("2.5");
  await page.getByRole("button", { name: "Сохранить" }).click();
  await expect(page.getByText("Шаблон сохранён")).toBeVisible();
  await expect(page.getByText("2.5")).toBeVisible();

  // Delete unreferenced (removed)
  await page
    .getByTestId("page-actions")
    .getByRole("button", { name: "Удалить" })
    .click();
  await expect(
    page.getByText("Если шаблон используется изделиями"),
  ).toBeVisible();
  await page.getByRole("button", { name: "Да", exact: true }).click();
  await expect(page.getByText("Удалено")).toBeVisible();
  await expect(page).toHaveURL("/products");

  // Search
  await page.getByLabel("Поиск").fill(templateName);
  await expect(page.getByRole("link", { name: templateName })).toBeVisible();
  await expect(
    page.getByRole("link", { name: duplicatedTemplateName }),
  ).toHaveCount(0);
  await page.getByLabel("Поиск").fill("definitely-no-match");
  await expect(page.getByText("Ничего не найдено")).toBeVisible();
  await page.getByLabel("Поиск").fill("");

  // Name reserved by a hidden template is rejected
  // NOTE: Not feasible in real-stack e2e today without Epic 5 (product_items).
  // Deleting an unreferenced template hard-deletes it, so we cannot create a hidden template via public API.
  // This remains a gap/risk to cover once product items can reference templates in e2e setup.
});
