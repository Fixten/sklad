import { expect, test, type APIRequestContext } from "@playwright/test";

const api = `http://127.0.0.1:${process.env.BACKEND_PORT ?? "1200"}/api`;

async function setLaborCost(request: APIRequestContext, workHourCost: number) {
  const response = await request.post(`${api}/settings`, {
    data: { work_hour_cost: workHourCost },
  });
  expect(response.ok()).toBeTruthy();
  expect(await response.json()).toMatchObject({ work_hour_cost: workHourCost });
}

test("configures labor cost and persists it", async ({ page, request }) => {
  await setLaborCost(request, 0);
  try {
    await page.goto("/settings");

    await expect(
      page.getByRole("heading", { name: "Настройки", level: 1 }),
    ).toBeVisible();

    const input = page.getByLabel("Стоимость часа работы");
    await expect(input).toBeVisible();
    await expect(input).toHaveValue("0");
    await expect(page.getByText("руб./час")).toBeVisible();

    await input.fill("1500");
    await page.getByRole("button", { name: "Сохранить" }).click();

    await expect(page.getByText("Сохранено")).toBeVisible();
    await expect(input).toHaveValue("1500");

    await page.reload();
    await expect(page.getByLabel("Стоимость часа работы")).toHaveValue("1500");

    await page.getByRole("link", { name: "Материалы" }).click();
    await expect(page).toHaveURL("/materials");
    await page.getByRole("link", { name: "Настройки" }).click();
    await expect(page).toHaveURL("/settings");
    await expect(page.getByLabel("Стоимость часа работы")).toHaveValue("1500");
  } finally {
    await setLaborCost(request, 0);
  }
});

test("shows validation error for invalid labor cost", async ({
  page,
  request,
}) => {
  await setLaborCost(request, 0);
  try {
    await page.goto("/settings");

    const input = page.getByLabel("Стоимость часа работы");
    await expect(input).toBeVisible();
    await expect(input).toHaveValue("0");

    await input.fill("");
    await page.getByRole("button", { name: "Сохранить" }).click();
    await expect(page.getByText("Укажите стоимость")).toBeVisible();

    await input.fill("1.5");
    await page.getByRole("button", { name: "Сохранить" }).click();
    await expect(page.getByText("Введите целое число рублей")).toBeVisible();
    await expect(input).toHaveValue("1.5");

    await page.reload();
    await expect(page.getByLabel("Стоимость часа работы")).toHaveValue("0");
  } finally {
    await setLaborCost(request, 0);
  }
});
