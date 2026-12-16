import { expect, test } from "vitest";

import { renderSupply, selectDoska } from "../../testHarness";

import SearchField from ".";

test("searches variants inline and selects one", async () => {
  const screen = await renderSupply(<SearchField rowId={0} />);

  await screen.getByLabelText("Поиск").fill("Дуб");

  await expect
    .element(screen.getByRole("listbox", { name: "Варианты" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("option", { name: "Дуб - Доска 40 мм" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("option", { name: "Дуб - Брусок 60 × 60" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("option", { name: "Дуб - Рейка 20 × 40" }))
    .toBeInTheDocument();

  await screen.getByRole("option", { name: "Дуб - Доска 40 мм" }).click();

  await expect
    .element(screen.getByLabelText("Поиск"))
    .toHaveValue("Дуб - Доска 40 мм");
  await expect.element(screen.getByRole("listbox")).not.toBeInTheDocument();
});

test("starts a new search when the selected field is edited", async () => {
  const screen = await renderSupply(<SearchField rowId={0} />);

  await selectDoska(screen);
  await screen.getByLabelText("Поиск").fill("Брусок");

  await expect
    .element(screen.getByRole("listbox", { name: "Варианты" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("option", { name: "Дуб - Брусок 60 × 60" }))
    .toBeInTheDocument();
});

test("shows the row's current variant in the search field", async () => {
  const screen = await renderSupply(<SearchField rowId={0} />, {
    rowDefaults: {
      typeId: "1",
      materialId: "10",
      variantId: "100",
      unit: "meters",
    },
  });

  await expect
    .element(screen.getByLabelText("Поиск"))
    .toHaveValue("Дуб - Доска 40 мм");
});
