import { expect, test } from "vitest";

import { renderSupply } from "../testHarness";

import RowDetailsFields from "./RowDetailsFields";
import SharedFields from "./SharedFields";

test("shows the unit cost for a row", async () => {
  const screen = await renderSupply(<RowDetailsFields rowId={0} />, {
    rowDefaults: { unit: "meters", quantity: "20", price: "12500" },
  });

  await expect.element(screen.getByText("Цена за единицу")).toBeInTheDocument();
  await expect.element(screen.getByText("625 ₽ / м")).toBeInTheDocument();
});

test("does not invalidate an empty price when switching to per-unit mode", async () => {
  const screen = await renderSupply(<RowDetailsFields rowId={0} />);

  await screen.getByRole("radio", { name: "За единицу" }).click();

  await expect
    .element(screen.getByText("Укажите цену закупки"))
    .not.toBeInTheDocument();
});

test("accepts a price with a comma and thousands separator", async () => {
  const screen = await renderSupply(<RowDetailsFields rowId={0} />, {
    rowDefaults: { variantId: "100", unit: "meters", quantity: "2" },
  });

  const price = screen.getByLabelText("Цена закупки, всего");
  await price.fill("1 000,50");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(screen.getByText("Укажите цену закупки"))
    .not.toBeInTheDocument();
  await expect.element(price).toHaveValue("1 000,50");
});

test("explains a non-numeric price instead of asking for it", async () => {
  const screen = await renderSupply(<RowDetailsFields rowId={0} />, {
    rowDefaults: { variantId: "100", unit: "meters", quantity: "2" },
  });

  await screen.getByLabelText("Цена закупки, всего").fill("abc");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect.element(screen.getByText("Введите число")).toBeInTheDocument();
});

test("accepts a quantity with a decimal comma", async () => {
  const screen = await renderSupply(<RowDetailsFields rowId={0} />, {
    rowDefaults: { variantId: "100", unit: "meters" },
  });

  const quantity = screen.getByLabelText("Количество");
  await quantity.fill("2,5");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect.element(quantity).toHaveValue("2,5");
  await expect
    .element(screen.getByText("Укажите количество"))
    .not.toBeInTheDocument();
});

test("shows the unit cost without a selected unit", async () => {
  const screen = await renderSupply(<RowDetailsFields rowId={0} />, {
    rowDefaults: { quantity: "2", price: "500" },
  });

  await expect.element(screen.getByText("Цена за единицу")).toBeInTheDocument();
});

test("restores the calculation line when switching back to total mode", async () => {
  const screen = await renderSupply(<RowDetailsFields rowId={0} />, {
    rowDefaults: { unit: "meters", quantity: "2", price: "500" },
  });

  await screen.getByRole("radio", { name: "За единицу" }).click();
  await expect
    .element(screen.getByText("Цена закупки, всего"))
    .toBeInTheDocument();

  await screen.getByRole("radio", { name: "Всего" }).click();
  await expect.element(screen.getByText("Цена за единицу")).toBeInTheDocument();
});

test("shows a read-only photo for the selected variant", async () => {
  const screen = await renderSupply(<RowDetailsFields rowId={0} />, {
    rowDefaults: { variantId: "103" },
  });

  await expect
    .element(screen.getByAltText("Фото варианта"))
    .toBeInTheDocument();
});

test("shows no photo area when the selected variant has no photo", async () => {
  const screen = await renderSupply(<RowDetailsFields rowId={0} />, {
    rowDefaults: { variantId: "100" },
  });

  await expect
    .element(screen.getByAltText("Фото варианта"))
    .not.toBeInTheDocument();
});

test("rejects fractional pieces", async () => {
  const screen = await renderSupply(<RowDetailsFields rowId={0} />, {
    rowDefaults: { variantId: "100", unit: "pieces" },
  });

  await screen.getByLabelText("Количество").fill("2.5");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(screen.getByText("Количество в штуках должно быть целым"))
    .toBeInTheDocument();
});

test("commits a picked existing supplier", async () => {
  const screen = await renderSupply(<SharedFields />);

  const supplier = screen.getByLabelText("Поставщик");
  await supplier.click();
  await supplier.fill("столяр");
  await screen.getByRole("option", { name: "Столярный двор" }).click();

  await expect.element(supplier).toHaveValue("Столярный двор");
});

test("offers no create row for an unknown supplier", async () => {
  const screen = await renderSupply(<SharedFields />);

  const supplier = screen.getByLabelText("Поставщик");
  await supplier.click();
  await supplier.fill("Новый поставщик");

  await expect
    .element(screen.getByRole("option", { name: "Создать Новый поставщик" }))
    .not.toBeInTheDocument();
});
