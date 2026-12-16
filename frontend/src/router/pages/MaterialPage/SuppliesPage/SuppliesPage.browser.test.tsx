import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";

import pathsRouter from "@/router/paths.router";

import {
  catalogFixtures,
  renderPage,
  stubPageApi,
  suppliesFixtures,
} from "../testHarness";

test("renders every supply with its context, quantity, cost, supplier, url and date", async () => {
  stubPageApi(suppliesFixtures);
  const screen = await renderPage(pathsRouter.supplies);

  await expect
    .element(screen.getByRole("heading", { name: "Поставки" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByText("Древесина · Доска сосна · Доска 100x20").first())
    .toBeInTheDocument();
  await expect.element(screen.getByText("Доска для пола")).toBeInTheDocument();
  await expect
    .element(screen.getByText("Количество").first())
    .toBeInTheDocument();
  await expect.element(screen.getByText("4.5 м").first()).toBeInTheDocument();
  await expect.element(screen.getByText("Остаток").first()).toBeInTheDocument();
  await expect
    .element(screen.getByText("100 ₽ / м").first())
    .toBeInTheDocument();
  await expect
    .element(screen.getByText("Столярный двор").first())
    .toBeInTheDocument();
  await expect
    .element(screen.getByText("2026-02-01").first())
    .toBeInTheDocument();

  const link = screen.getByRole("link", { name: "Ссылка" });
  await expect
    .element(link)
    .toHaveAttribute("href", "https://example.com/supplies/200");
  await expect.element(link).toHaveAttribute("target", "_blank");

  await expect
    .element(screen.getByText("Металл · Болт · Саморез 35"))
    .toBeInTheDocument();
  await expect.element(screen.getByText("10 шт").first()).toBeInTheDocument();
  await expect.element(screen.getByText("8 шт").first()).toBeInTheDocument();
  await expect
    .element(screen.getByText("10 ₽ / шт").first())
    .toBeInTheDocument();
  await expect
    .element(screen.getByText("Лесная база").first())
    .toBeInTheDocument();
  await expect
    .element(screen.getByText("2026-03-15").first())
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("link", { name: "Доска 100x20" }).first())
    .toHaveAttribute("href", "/materials/supplies/200");
});

test("filters to one variant with its title, stock and a clear-control", async () => {
  stubPageApi(suppliesFixtures);
  const screen = await renderPage(`${pathsRouter.supplies}?variant=100`);

  await expect
    .element(screen.getByRole("heading", { name: "Поставки — Доска 100x20" }))
    .toBeInTheDocument();
  await expect.element(screen.getByText("7 м").first()).toBeInTheDocument();
  await expect.element(screen.getByText("Доска для пола")).toBeInTheDocument();
  await expect
    .element(screen.getByRole("link", { name: "Доска 100x20" }).first())
    .toHaveAttribute("href", "/materials/supplies/200");
  await expect
    .element(screen.getByText("Саморезы для сборки"))
    .not.toBeInTheDocument();

  const clear = screen.getByRole("link", { name: "Все поставки" });
  await expect.element(clear).toHaveAttribute("href", pathsRouter.supplies);
  await clear.click();

  await expect
    .element(screen.getByRole("heading", { name: "Поставки" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByText("Саморезы для сборки"))
    .toBeInTheDocument();
});

test.each(["", "unknown value&flag"])(
  "keeps detail links plain when variant parameter is %j",
  async (variantParam) => {
    stubPageApi(suppliesFixtures);
    const screen = await renderPage(
      `${pathsRouter.supplies}?variant=${encodeURIComponent(variantParam)}`,
    );

    await expect
      .element(screen.getByRole("link", { name: "Доска 100x20" }).first())
      .toHaveAttribute("href", "/materials/supplies/200");
  },
);

test("hides the clear-control when viewing all supplies", async () => {
  stubPageApi(suppliesFixtures);
  const screen = await renderPage(pathsRouter.supplies);

  await expect
    .element(screen.getByRole("link", { name: "Все поставки" }))
    .not.toBeInTheDocument();
});

test("searches supplies by description", async () => {
  stubPageApi(suppliesFixtures);
  const screen = await renderPage(pathsRouter.supplies);

  await userEvent.type(screen.getByLabelText("Поиск"), "ДЛЯ ПОЛА");

  await expect.element(screen.getByText("Доска для пола")).toBeInTheDocument();
  await expect
    .element(screen.getByText("Саморезы для сборки"))
    .not.toBeInTheDocument();
});

test("searches supplies by supplier name", async () => {
  stubPageApi(suppliesFixtures);
  const screen = await renderPage(pathsRouter.supplies);

  await userEvent.type(screen.getByLabelText("Поиск"), "лесная");

  await expect
    .element(screen.getByText("10 ₽ / шт").first())
    .toBeInTheDocument();
  await expect
    .element(screen.getByText("Доска для пола"))
    .not.toBeInTheDocument();
});

test("searches supplies by variant, material and type names", async () => {
  stubPageApi(suppliesFixtures);
  const screen = await renderPage(pathsRouter.supplies);
  const input = screen.getByLabelText("Поиск");

  await userEvent.type(input, "саморез");
  await expect
    .element(screen.getByText("Саморезы для сборки"))
    .toBeInTheDocument();
  await expect
    .element(screen.getByText("Доска для пола"))
    .not.toBeInTheDocument();

  await userEvent.clear(input);
  await userEvent.type(input, "болт");
  await expect
    .element(screen.getByText("Саморезы для сборки"))
    .toBeInTheDocument();
  await expect
    .element(screen.getByText("Доска для пола"))
    .not.toBeInTheDocument();

  await userEvent.clear(input);
  await userEvent.type(input, "металл");
  await expect
    .element(screen.getByText("Саморезы для сборки"))
    .toBeInTheDocument();
  await expect
    .element(screen.getByText("Доска для пола"))
    .not.toBeInTheDocument();

  await userEvent.clear(input);
  await userEvent.type(input, "древесина");
  await expect.element(screen.getByText("Доска для пола")).toBeInTheDocument();
  await expect
    .element(screen.getByText("Саморезы для сборки"))
    .not.toBeInTheDocument();
});

test("offers to create the first supply from an empty list", async () => {
  stubPageApi({ ...catalogFixtures, supplies: [] });
  const screen = await renderPage(pathsRouter.supplies);

  await expect.element(screen.getByText("Поставок нет")).toBeInTheDocument();
  await expect
    .element(screen.getByRole("link", { name: "Добавить поставку" }))
    .toHaveAttribute("href", pathsRouter.supply);
  await expect
    .element(screen.getByRole("button", { name: "Добавить поставку" }))
    .toBeInTheDocument();
});

test("keeps the variant in the create link from an empty filtered list", async () => {
  stubPageApi({ ...catalogFixtures, supplies: [] });
  const screen = await renderPage(`${pathsRouter.supplies}?variant=101`);

  await expect.element(screen.getByText("Поставок нет")).toBeInTheDocument();
  await expect.element(screen.getByText("0 шт").first()).toBeInTheDocument();
  await expect
    .element(screen.getByRole("link", { name: "Добавить поставку" }))
    .toHaveAttribute("href", `${pathsRouter.supply}?variant=101`);
  await screen.getByRole("button", { name: "Добавить поставку" }).click();
  await expect
    .element(
      screen.getByRole("heading", { name: "Добавить поставку", exact: true }),
    )
    .toBeInTheDocument();
  await expect.element(screen.getByLabelText("Тип")).toHaveValue("Металл");
  await expect.element(screen.getByLabelText("Материал")).toHaveValue("Болт");
  await expect
    .element(screen.getByLabelText("Вариант"))
    .toHaveValue("Саморез 35");
  await expect
    .element(screen.getByRole("combobox", { name: /Единица/ }))
    .toMatchTextContent("штука");
});

test("opens a prefilled supply from a filtered supplies page", async () => {
  stubPageApi(suppliesFixtures);
  const screen = await renderPage(`${pathsRouter.supplies}?variant=100`);

  await screen.getByRole("button", { name: "Добавить поставку" }).click();

  await expect
    .element(screen.getByRole("heading", { name: "Добавить поставку" }))
    .toBeInTheDocument();
  await expect.element(screen.getByLabelText("Тип")).toHaveValue("Древесина");
  await expect
    .element(screen.getByLabelText("Материал"))
    .toHaveValue("Доска сосна");
  await expect
    .element(screen.getByLabelText("Вариант"))
    .toHaveValue("Доска 100x20");
  await expect
    .element(screen.getByRole("combobox", { name: /Единица/ }))
    .toMatchTextContent("метр");
});

test("shows the hidden toggle only when hidden supplies exist", async () => {
  stubPageApi(suppliesFixtures);
  const screen = await renderPage(pathsRouter.supplies);

  await expect
    .element(screen.getByRole("button", { name: "Показать скрытые" }))
    .not.toBeInTheDocument();
});

test("toggles hidden supplies and restores from a list card", async () => {
  const hiddenSupply = {
    ...(suppliesFixtures.supplies?.[0] ?? {
      id: 200,
      material_variant_id: 100,
      unit: "meters" as const,
      quantity: 4.5,
      remaining_quantity: 4.5,
      purchase_price: 450,
      unit_purchase_cost: 100,
      created_at: "2026-02-01T12:00:00.000Z",
    }),
    id: 299,
    description: "Скрытая поставка",
    deleted_at: "2026-04-01T00:00:00.000Z",
  };
  const requests = stubPageApi({
    ...suppliesFixtures,
    supplies: [...(suppliesFixtures.supplies ?? []), hiddenSupply],
  });
  const screen = await renderPage(pathsRouter.supplies);

  await expect
    .element(screen.getByText("Скрытая поставка"))
    .not.toBeInTheDocument();
  await screen.getByRole("button", { name: "Показать скрытые" }).click();
  await expect
    .element(screen.getByText("Скрытая поставка"))
    .toBeInTheDocument();
  await expect.element(screen.getByText("Скрыто")).toBeInTheDocument();

  await screen.getByRole("button", { name: "Восстановить" }).click();

  await expect.element(screen.getByText("Восстановлено")).toBeInTheDocument();
  await expect
    .element(screen.getByText("Скрытая поставка"))
    .toBeInTheDocument();
  expect(
    requests.some(
      (request) =>
        request.method === "POST" && request.path === "/api/supply/restore/299",
    ),
  ).toBe(true);
});

test("deletes a supply from the list card", async () => {
  const requests = stubPageApi(suppliesFixtures);
  const screen = await renderPage(pathsRouter.supplies);
  await userEvent.type(screen.getByLabelText("Поиск"), "саморез");

  await screen.getByRole("button", { name: "Удалить" }).click();
  await expect.element(screen.getByText("Удалить?")).toBeInTheDocument();
  await screen.getByRole("button", { name: "Да" }).click();

  await expect.element(screen.getByText("Удалено")).toBeInTheDocument();
  await expect
    .element(screen.getByText("Саморезы для сборки"))
    .not.toBeInTheDocument();
  expect(
    requests.some(
      (request) =>
        request.method === "DELETE" && request.path === "/api/supply/202",
    ),
  ).toBe(true);
});
