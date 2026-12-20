import { afterEach, expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";

import type { FeatureName } from "@/config/features";
import type { VariantModel } from "@/features/Variant/Variant.model";
import { errorResponse, stubRoutes } from "@/test/apiStub.vitest";

import {
  type Page,
  type PageFixtures,
  catalogFixtures,
  pageRoutes,
  renderPage,
  stubPageApi,
} from "./testHarness";

const flags: Partial<Record<FeatureName, boolean>> = vi.hoisted(() => ({
  supply: true,
  supplier: true,
}));

vi.mock("@/config/features", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/config/features")>();
  return {
    ...actual,
    isFeatureEnabled: (name: FeatureName) =>
      flags[name] ?? actual.isFeatureEnabled(name),
  };
});

afterEach(() => {
  flags.supply = true;
  flags.supplier = true;
});

const switchLevel = async (screen: Page, label: string) => {
  await screen.getByRole("combobox", { name: "Уровень" }).click();
  await screen.getByRole("option", { name: label }).click();
};

test("opens the actions palette with the supply action", async () => {
  stubPageApi();
  const screen = await renderPage();

  await screen.getByPlaceholder("Начать работу").click();

  await expect
    .element(screen.getByRole("listbox", { name: "Действия" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByText("Добавить поставку"))
    .toBeInTheDocument();
});

test("lists the supplies and suppliers pages in the actions palette", async () => {
  stubPageApi();
  const screen = await renderPage();

  await screen.getByPlaceholder("Начать работу").click();

  await expect.element(screen.getByText("Поставки")).toBeInTheDocument();
  await expect.element(screen.getByText("Поставщики")).toBeInTheDocument();
});

test("hides the supply entries in the palette when the supply flag is off", async () => {
  stubPageApi();
  flags.supply = false;
  const screen = await renderPage();

  await screen.getByPlaceholder("Начать работу").click();

  await expect.element(screen.getByText("Поставщики")).toBeInTheDocument();
  await expect.element(screen.getByText("Поставки")).not.toBeInTheDocument();
  await expect
    .element(screen.getByText("Добавить поставку"))
    .not.toBeInTheDocument();
});

test("hides the suppliers entry in the palette when the supplier flag is off", async () => {
  stubPageApi();
  flags.supplier = false;
  const screen = await renderPage();

  await screen.getByPlaceholder("Начать работу").click();

  await expect.element(screen.getByText("Поставки")).toBeInTheDocument();
  await expect.element(screen.getByText("Поставщики")).not.toBeInTheDocument();
});

test("renders the catalog list area with an empty state", async () => {
  stubPageApi();
  const screen = await renderPage();

  await expect
    .element(screen.getByTestId("material-catalog-list"))
    .toBeInTheDocument();
  await expect
    .element(screen.getByTestId("material-catalog-empty"))
    .toBeInTheDocument();
  await expect.element(screen.getByText("Каталог пуст")).toBeInTheDocument();
});

test("uses Материалы as the default level", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage();

  await expect
    .element(
      screen.getByRole("combobox", { name: "Уровень" }).getByText("Материалы"),
    )
    .toBeInTheDocument();
  await expect.element(screen.getByText("Доска сосна")).toBeInTheDocument();
  await expect
    .element(screen.getByText("Доска сосна · Древесина"))
    .not.toBeInTheDocument();
});

test("lists levels in variant, material, type order", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage();

  await screen.getByRole("combobox", { name: "Уровень" }).click();
  const options = screen.getByRole("option").all();

  expect(options).toHaveLength(3);
  const [variantOption, materialOption, typeOption] = options;
  if (!variantOption || !materialOption || !typeOption) {
    throw new Error("Expected 3 level options");
  }
  await expect.element(variantOption).toHaveTextContent("Варианты");
  await expect.element(materialOption).toHaveTextContent("Материалы");
  await expect.element(typeOption).toHaveTextContent("Типы");
});

test("rounds stock to three decimals on the card", async () => {
  stubPageApi({
    ...catalogFixtures,
    supplies: [
      {
        id: 300,
        material_variant_id: 100,
        unit: "meters",
        quantity: 0.1,
        remaining_quantity: 0.1,
        purchase_price: 100,
        unit_purchase_cost: 100,
        created_at: "2026-02-01T00:00:00.000Z",
      },
      {
        id: 301,
        material_variant_id: 100,
        unit: "meters",
        quantity: 0.2,
        remaining_quantity: 0.2,
        purchase_price: 100,
        unit_purchase_cost: 100,
        created_at: "2026-03-01T00:00:00.000Z",
      },
    ],
  });
  const screen = await renderPage();
  await switchLevel(screen, "Варианты");

  await expect.element(screen.getByText("0.3 м")).toBeInTheDocument();
});

test("reports rejected supplies with an error toast", async () => {
  stubRoutes({
    ...pageRoutes(catalogFixtures),
    "/api/supply": {
      get: () => errorResponse(400, "Supplies unavailable"),
    },
  });
  const screen = await renderPage();
  await switchLevel(screen, "Варианты");

  await expect.element(screen.getByText("Доска 100x20")).toBeInTheDocument();
  await expect.element(screen.getByText("Саморез 35")).toBeInTheDocument();
  await expect.element(screen.getByText("Фанера 4мм")).toBeInTheDocument();
  await expect
    .element(screen.getByText("Не удалось загрузить данные"))
    .toBeVisible();
  expect(screen.getByText("Не удалось загрузить данные").all()).toHaveLength(1);
});

test("filters materials by own name", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage();

  await userEvent.type(screen.getByLabelText("Поиск"), "болт");

  await expect.element(screen.getByText("Болт")).toBeInTheDocument();
  await expect.element(screen.getByText("Доска сосна")).not.toBeInTheDocument();
});

test("filters materials by type name", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage();

  await userEvent.type(screen.getByLabelText("Поиск"), "металл");

  await expect.element(screen.getByText("Болт")).toBeInTheDocument();
  await expect.element(screen.getByText("Доска сосна")).not.toBeInTheDocument();
});

test("filters variants by own name", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage();
  await switchLevel(screen, "Варианты");

  await userEvent.type(screen.getByLabelText("Поиск"), "саморез");

  await expect.element(screen.getByText("Саморез 35")).toBeInTheDocument();
  await expect
    .element(screen.getByText("Доска 100x20"))
    .not.toBeInTheDocument();
  await expect.element(screen.getByText("Фанера 4мм")).not.toBeInTheDocument();
});

test("filters types by own name", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage();
  await switchLevel(screen, "Типы");

  await userEvent.type(screen.getByLabelText("Поиск"), "металл");

  await expect.element(screen.getByText("Металл")).toBeInTheDocument();
  await expect.element(screen.getByText("Древесина")).not.toBeInTheDocument();
});

test("shows empty state when search has no matches", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage();

  await userEvent.type(screen.getByLabelText("Поиск"), "zzzz");

  await expect
    .element(screen.getByTestId("material-catalog-empty"))
    .toBeInTheDocument();
  await expect.element(screen.getByText("Каталог пуст")).toBeInTheDocument();
});

test("clears search and restores all default rows", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage();
  const input = screen.getByLabelText("Поиск");

  await userEvent.type(input, "саморез");
  await expect.element(screen.getByText("Доска сосна")).not.toBeInTheDocument();

  await userEvent.clear(input);

  await expect.element(screen.getByText("Доска сосна")).toBeInTheDocument();
  await expect.element(screen.getByText("Болт")).toBeInTheDocument();
  await expect.element(screen.getByText("Фанера")).toBeInTheDocument();
});

test("catalog root is /materials", async () => {
  stubPageApi();
  const screen = await renderPage();

  await expect
    .element(screen.getByRole("link", { name: "Материалы" }))
    .toHaveAttribute("href", "/materials");
});

test("links variant page cards to their supply pages", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage("/materials/variant/100");

  await expect
    .element(screen.getByRole("link", { name: "Доска 100x20" }).nth(0))
    .toHaveAttribute("href", "/materials/supplies/200");
  await expect
    .element(screen.getByRole("link", { name: "Доска 100x20" }).nth(1))
    .toHaveAttribute("href", "/materials/supplies/201");
});

test("hides supply cards and buttons on the variant page when supply is disabled", async () => {
  flags.supply = false;
  stubPageApi(catalogFixtures);
  const screen = await renderPage("/materials/variant/100");

  await expect
    .element(
      screen.getByRole("heading", { name: "Вариант Доска 100x20", level: 1 }),
    )
    .toBeInTheDocument();
  await expect
    .element(screen.getByText("Доска для пола"))
    .not.toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Поставки" }))
    .not.toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Добавить поставку" }))
    .not.toBeInTheDocument();
});

test("does not offer supply creation on a hidden variant page", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage("/materials/variant/102");

  await expect.element(screen.getByText("Поставок нет")).toBeInTheDocument();
  await expect
    .element(screen.getByRole("link", { name: "Добавить поставку" }))
    .not.toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Добавить поставку" }))
    .not.toBeInTheDocument();
});

test("says there are no active supplies when all variant supplies are hidden", async () => {
  stubPageApi({
    ...catalogFixtures,
    supplies: catalogFixtures.supplies.map((supply) =>
      supply.material_variant_id === 100
        ? { ...supply, deleted_at: "2026-04-01T10:00:00.000Z" }
        : supply,
    ),
  });
  const screen = await renderPage("/materials/variant/100");

  await expect
    .element(screen.getByText("Нет активных поставок"))
    .toBeInTheDocument();
  await expect
    .element(screen.getByText("Доска для пола"))
    .not.toBeInTheDocument();
});

test("shows hidden parent context on the variant page", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage("/materials/variant/103");

  await expect
    .element(
      screen.getByRole("heading", { name: "Вариант Фанера 4мм", level: 1 }),
    )
    .toBeInTheDocument();
  await expect
    .element(screen.getByText("Фанера · Скрытый тип"))
    .toBeInTheDocument();
});

test("shows not found for an unknown id", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage("/materials/type/999999");

  await expect
    .element(screen.getByText("Запись не найдена"))
    .toBeInTheDocument();
});

test("prefills a supply from the variant query param", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage("/materials/supply?variant=103");

  await expect
    .element(screen.getByLabelText("Тип"))
    .toHaveValue("Скрытый тип (скрыт)");
  await expect.element(screen.getByLabelText("Материал")).toHaveValue("Фанера");
  await expect
    .element(screen.getByLabelText("Вариант"))
    .toHaveValue("Фанера 4мм");
  await expect
    .element(screen.getByRole("combobox", { name: /Единица/ }))
    .toMatchTextContent("штука");
});

test("keeps user input when variant data arrives late", async () => {
  let resolveVariants: (rows: VariantModel[]) => void = () => undefined;
  const deferred = new Promise<VariantModel[]>((resolve) => {
    resolveVariants = resolve;
  });

  stubRoutes({
    ...pageRoutes(catalogFixtures),
    "/api/material-variant": { get: () => deferred },
  });
  const screen = await renderPage("/materials/supply?variant=100");

  await screen.getByLabelText("Количество").fill("5");

  resolveVariants(catalogFixtures.variants);

  await expect
    .element(screen.getByRole("status", { name: "Загрузка" }).first())
    .not.toBeInTheDocument();

  await expect.element(screen.getByLabelText("Количество")).toHaveValue("5");
  await expect.element(screen.getByLabelText("Тип")).toHaveValue("");
  await expect.element(screen.getByLabelText("Материал")).toHaveValue("");
  await expect.element(screen.getByLabelText("Вариант")).toHaveValue("");
});

test("ignores a hidden variant id in the supply query", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage("/materials/supply?variant=102");

  await expect.element(screen.getByLabelText("Вариант")).toHaveValue("");
});

test("edits a type: prefilled form, PATCH body and updated view", async () => {
  const requests = stubPageApi(catalogFixtures);
  const screen = await renderPage("/materials/type/1");

  await screen.getByRole("button", { name: "Редактировать" }).click();

  await expect
    .element(screen.getByLabelText("Название"))
    .toHaveValue("Древесина");
  await expect
    .element(screen.getByLabelText("Описание"))
    .toHaveValue("Пиломатериалы");

  await screen.getByLabelText("Название").fill("Древесина твёрдая");
  await screen.getByLabelText("Описание").fill("Твёрдые породы");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(
      screen.getByRole("heading", { name: "Тип Древесина твёрдая", level: 1 }),
    )
    .toBeInTheDocument();
  await expect.element(screen.getByText("Твёрдые породы")).toBeInTheDocument();
  expect(patchesTo(requests, "/api/material-type/1")?.body).toEqual({
    name: "Древесина твёрдая",
    description: "Твёрдые породы",
  });
});

test("rejects an empty type name without saving", async () => {
  const requests = stubPageApi(catalogFixtures);
  const screen = await renderPage("/materials/type/1");

  await screen.getByRole("button", { name: "Редактировать" }).click();
  await screen.getByLabelText("Название").fill("   ");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(screen.getByText("Укажите название"))
    .toBeInTheDocument();
  expect(requests.filter((request) => request.method === "PATCH")).toHaveLength(
    0,
  );
});

test("shows a mapped server error and keeps values on a failed type save", async () => {
  const requests = stubRoutes({
    ...pageRoutes(catalogFixtures),
    "/api/material-type/{id}": {
      patch: () => errorResponse(409, "Name already exists"),
    },
  });
  const screen = await renderPage("/materials/type/1");

  await screen.getByRole("button", { name: "Редактировать" }).click();
  await screen.getByLabelText("Название").fill("Металл");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(screen.getByText("Такое имя уже занято."))
    .toBeInTheDocument();
  await expect.element(screen.getByLabelText("Название")).toHaveValue("Металл");
  expect(requests.filter((request) => request.method === "PATCH")).toHaveLength(
    1,
  );
});

test("edits a material: prefilled form, PATCH body and updated view", async () => {
  const requests = stubPageApi(catalogFixtures);
  const screen = await renderPage("/materials/material/10");

  await screen.getByRole("button", { name: "Редактировать" }).click();

  await expect
    .element(screen.getByLabelText("Название"))
    .toHaveValue("Доска сосна");
  await expect
    .element(screen.getByLabelText("Описание"))
    .toHaveValue("Сорт первый");
  await expect
    .element(screen.getByRole("combobox", { name: "Тип" }))
    .toMatchTextContent("Древесина");

  await screen.getByLabelText("Название").fill("Доска липа");
  await screen.getByLabelText("Описание").fill("");
  await screen.getByRole("combobox", { name: "Тип" }).click();
  await screen.getByRole("option", { name: "Металл" }).click();
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(
      screen.getByRole("heading", { name: "Материал Доска липа", level: 1 }),
    )
    .toBeInTheDocument();
  await expect.element(screen.getByText("Металл")).toBeInTheDocument();
  expect(patchesTo(requests, "/api/material/10")?.body).toEqual({
    name: "Доска липа",
    description: null,
    material_type_id: 2,
  });
});

test("rejects a material edit without an available type", async () => {
  const requests = stubPageApi({
    ...catalogFixtures,
    types: catalogFixtures.types.filter((type) => type.id !== 1),
  });
  const screen = await renderPage("/materials/material/10");

  await screen.getByRole("button", { name: "Редактировать" }).click();
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect.element(screen.getByText("Выберите тип")).toBeInTheDocument();
  expect(requests.filter((request) => request.method === "PATCH")).toHaveLength(
    0,
  );
});

test("keeps a hidden type selectable but omits it from the PATCH", async () => {
  const requests = stubPageApi(catalogFixtures);
  const screen = await renderPage("/materials/material/13");

  await screen.getByRole("button", { name: "Редактировать" }).click();
  await expect
    .element(screen.getByRole("combobox", { name: "Тип" }))
    .toMatchTextContent("Скрытый тип (скрыт)");

  await screen.getByLabelText("Название").fill("Фанера берёзовая");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  expect(patchesTo(requests, "/api/material/13")?.body).toEqual({
    name: "Фанера берёзовая",
    description: null,
  });
});

test("keeps a hidden material selectable but omits it from a variant PATCH", async () => {
  const requests = stubPageApi({
    ...catalogFixtures,
    variants: [
      ...catalogFixtures.variants,
      {
        id: 107,
        name: "Скрытый шпон",
        unit: "pieces",
        material_id: 12,
        created_at: "2026-01-01T00:00:00.000Z",
        has_photo: false,
      },
    ],
  });
  const screen = await renderPage("/materials/variant/107");

  await screen.getByRole("button", { name: "Редактировать" }).click();
  await expect
    .element(screen.getByRole("combobox", { name: "Материал" }))
    .toMatchTextContent("Скрытый материал (скрыт)");

  await screen.getByLabelText("Название").fill("Скрытый шпон 2");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(
      screen.getByRole("heading", { name: "Вариант Скрытый шпон 2", level: 1 }),
    )
    .toBeInTheDocument();
  expect(patchesTo(requests, "/api/material-variant/107")?.body).toEqual({
    name: "Скрытый шпон 2",
    unit: "pieces",
  });
});

test("omits the unit from the PATCH when the detail cannot be loaded", async () => {
  const routes = pageRoutes(catalogFixtures);
  const requests = stubRoutes({
    ...routes,
    "/api/material-variant/{id}": {
      get: () => errorResponse(500, "Variant unavailable"),
      patch: routes["/api/material-variant/{id}"].patch,
    },
  });
  const screen = await renderPage("/materials/variant/100");

  await screen.getByRole("button", { name: "Редактировать" }).click();

  await expect
    .element(screen.getByText("Не удалось проверить единицу"))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("combobox", { name: "Единица" }))
    .toBeDisabled();

  await screen.getByLabelText("Название").fill("Доска 100x25");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(
      screen.getByRole("heading", { name: "Вариант Доска 100x25", level: 1 }),
    )
    .toBeInTheDocument();
  expect(patchesTo(requests, "/api/material-variant/100")?.body).toEqual({
    name: "Доска 100x25",
  });
});

test("edits a variant: prefilled form, PATCH body and updated view", async () => {
  const requests = stubPageApi(catalogFixtures);
  const screen = await renderPage("/materials/variant/100");

  await screen.getByRole("button", { name: "Редактировать" }).click();

  await expect
    .element(screen.getByLabelText("Название"))
    .toHaveValue("Доска 100x20");
  await expect
    .element(screen.getByRole("combobox", { name: "Материал" }))
    .toMatchTextContent("Доска сосна");
  await expect
    .element(screen.getByRole("combobox", { name: "Единица" }))
    .toMatchTextContent("метр");

  await screen.getByLabelText("Название").fill("Доска 100x25");
  await screen.getByRole("combobox", { name: "Единица" }).click();
  await screen.getByRole("option", { name: "штука" }).click();
  await screen.getByRole("combobox", { name: "Материал" }).click();
  await screen.getByRole("option", { name: "Болт" }).click();
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(
      screen.getByRole("heading", { name: "Вариант Доска 100x25", level: 1 }),
    )
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("link", { name: "Болт" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("link", { name: "Металл" }))
    .toBeInTheDocument();
  await expect.element(screen.getByText("Единица: штука")).toBeInTheDocument();
  expect(patchesTo(requests, "/api/material-variant/100")?.body).toEqual({
    name: "Доска 100x25",
    unit: "pieces",
    material_id: 11,
  });
});

test("removes an existing photo only when the variant is saved", async () => {
  const variant = catalogFixtures.variants[0];
  if (!variant) throw new Error("Missing variant fixture");
  const requests = stubPageApi({
    ...catalogFixtures,
    variants: [{ ...variant, has_photo: true }],
  });
  const screen = await renderPage("/materials/variant/100");

  await screen.getByRole("button", { name: "Редактировать" }).click();
  await screen.getByRole("button", { name: "Удалить фото" }).click();

  expect(
    requests.some(
      (request) =>
        request.method === "DELETE" &&
        request.path.startsWith("/api/material-variant/photo/"),
    ),
  ).toBe(false);

  await screen.getByRole("button", { name: "Сохранить" }).click();

  expect(
    requests.some(
      (request) =>
        request.method === "DELETE" &&
        request.path === "/api/material-variant/photo/100",
    ),
  ).toBe(true);
  await expect
    .element(screen.getByAltText("Фото варианта"))
    .not.toBeInTheDocument();
});

test("applies a selected photo only when the variant is saved", async () => {
  const requests = stubPageApi(catalogFixtures);
  const screen = await renderPage("/materials/variant/100");

  await screen.getByRole("button", { name: "Редактировать" }).click();
  await userEvent.upload(
    screen.getByLabelText("Фото"),
    new File(["image"], "photo.png", { type: "image/png" }),
  );

  expect(requests.some((request) => request.path.includes("/photo"))).toBe(
    false,
  );

  await screen.getByRole("button", { name: "Сохранить" }).click();

  expect(
    requests.some(
      (request) =>
        request.method === "PUT" &&
        request.path === "/api/material-variant/photo/100",
    ),
  ).toBe(true);
});

test("rejects a variant edit without an available material", async () => {
  const requests = stubPageApi({
    ...catalogFixtures,
    materials: catalogFixtures.materials.filter(
      (material) => material.id !== 10,
    ),
  });
  const screen = await renderPage("/materials/variant/100");

  await screen.getByRole("button", { name: "Редактировать" }).click();
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(screen.getByText("Выберите материал"))
    .toBeInTheDocument();
  expect(requests.filter((request) => request.method === "PATCH")).toHaveLength(
    0,
  );
});

test("fetches the unit lock on edit and omits a locked unit from the PATCH", async () => {
  const requests = stubPageApi({ ...catalogFixtures, unitLocked: true });
  const screen = await renderPage("/materials/variant/100");

  expect(
    requests.some((request) => request.path === "/api/material-variant/100"),
  ).toBe(false);

  await screen.getByRole("button", { name: "Редактировать" }).click();

  await expect
    .element(screen.getByText("Единицу нельзя изменить"))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("combobox", { name: "Единица" }))
    .toBeDisabled();
  expect(
    requests.some((request) => request.path === "/api/material-variant/100"),
  ).toBe(true);

  await screen.getByLabelText("Название").fill("Доска 200x40");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(
      screen.getByRole("heading", { name: "Вариант Доска 200x40", level: 1 }),
    )
    .toBeInTheDocument();
  expect(patchesTo(requests, "/api/material-variant/100")?.body).toEqual({
    name: "Доска 200x40",
  });
});

test("renames a hidden type without changing other fields", async () => {
  const requests = stubPageApi(catalogFixtures);
  const screen = await renderPage("/materials/type/3");

  await screen.getByRole("button", { name: "Переименовать" }).click();
  await expect
    .element(screen.getByLabelText("Название"))
    .toHaveValue("Скрытый тип");
  await expect
    .element(screen.getByLabelText("Описание"))
    .not.toBeInTheDocument();

  await screen.getByLabelText("Название").fill("Скрытый тип 2");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  expect(patchesTo(requests, "/api/material-type/3")?.body).toEqual({
    name: "Скрытый тип 2",
  });
});

test("renames a hidden material without changing other fields", async () => {
  const requests = stubPageApi(catalogFixtures);
  const screen = await renderPage("/materials/material/12");

  await screen.getByRole("button", { name: "Переименовать" }).click();
  await expect
    .element(screen.getByLabelText("Описание"))
    .not.toBeInTheDocument();
  await expect
    .element(screen.getByRole("combobox", { name: "Тип" }))
    .not.toBeInTheDocument();

  await screen.getByLabelText("Название").fill("Скрытый материал 2");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  expect(patchesTo(requests, "/api/material/12")?.body).toEqual({
    name: "Скрытый материал 2",
  });
});

test("renames a hidden variant without changing other fields", async () => {
  const requests = stubPageApi(catalogFixtures);
  const screen = await renderPage("/materials/variant/102");

  await screen.getByRole("button", { name: "Переименовать" }).click();
  await expect
    .element(screen.getByRole("combobox", { name: "Единица" }))
    .not.toBeInTheDocument();
  await expect
    .element(screen.getByRole("combobox", { name: "Материал" }))
    .not.toBeInTheDocument();
  await expect.element(screen.getByLabelText("Фото")).toBeInTheDocument();

  await screen.getByLabelText("Название").fill("Скрытый вариант 2");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  expect(patchesTo(requests, "/api/material-variant/102")?.body).toEqual({
    name: "Скрытый вариант 2",
  });
});

const patchesTo = (
  requests: { method: string; path: string; body: unknown }[],
  path: string,
) =>
  requests.find(
    (request) => request.method === "PATCH" && request.path === path,
  );

const postsTo = (
  requests: { method: string; path: string; body: unknown }[],
  path: string,
) =>
  requests.find(
    (request) => request.method === "POST" && request.path === path,
  );

test("shows create actions in command palette", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage();

  await screen.getByPlaceholder("Начать работу").click();
  await expect
    .element(screen.getByRole("option", { name: "Добавить материал" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("option", { name: "Добавить тип" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("option", { name: "Добавить вариант" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("option", { name: "Добавить поставщика" }))
    .toBeInTheDocument();
});

test("creates a material from a type page with the type prefilled", async () => {
  const requests = stubPageApi(catalogFixtures);
  const screen = await renderPage("/materials/type/2");

  await screen.getByRole("button", { name: "Добавить материал" }).click();
  await expect
    .element(screen.getByRole("combobox", { name: "Тип" }))
    .toMatchTextContent("Металл");

  await screen.getByLabelText("Название").fill("Шайба");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(screen.getByRole("heading", { name: "Материал Шайба", level: 1 }))
    .toBeInTheDocument();
  await expect.element(screen.getByText("Металл")).toBeInTheDocument();
  expect(postsTo(requests, "/api/material")?.body).toEqual({
    name: "Шайба",
    description: null,
    material_type_id: 2,
  });
});

test("creates a variant from a material page with the material prefilled", async () => {
  const requests = stubPageApi(catalogFixtures);
  const screen = await renderPage("/materials/material/11");

  await screen.getByRole("button", { name: "Добавить вариант" }).click();
  await expect
    .element(screen.getByRole("combobox", { name: "Материал" }))
    .toMatchTextContent("Болт");

  await screen.getByLabelText("Название").fill("Болт М10");
  await screen.getByRole("combobox", { name: "Единица" }).click();
  await screen.getByRole("option", { name: "штука" }).click();
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(
      screen.getByRole("heading", { name: "Вариант Болт М10", level: 1 }),
    )
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("link", { name: "Болт" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("link", { name: "Металл" }))
    .toBeInTheDocument();
  expect(postsTo(requests, "/api/material-variant")?.body).toEqual({
    name: "Болт М10",
    unit: "pieces",
    material_id: 11,
  });
});

test("validates required create fields without sending a POST", async () => {
  const requests = stubPageApi(catalogFixtures);
  const screen = await renderPage("/materials/material/new");

  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(screen.getByText("Укажите название"))
    .toBeInTheDocument();
  await expect.element(screen.getByText("Выберите тип")).toBeInTheDocument();
  expect(requests.filter((request) => request.method === "POST")).toHaveLength(
    0,
  );
});

test("restores a hidden material from its page", async () => {
  stubPageApi(catalogFixtures);
  const screen = await renderPage("/materials/material/12");

  await expect.element(screen.getByText("Скрыто")).toBeInTheDocument();
  await screen.getByRole("button", { name: "Восстановить" }).click();

  await expect.element(screen.getByText("Скрыто")).not.toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Редактировать" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Добавить вариант" }))
    .toBeInTheDocument();
});

const imageUrl = "https://images.example.com/cat.png";
const imageBytes = "image-bytes";

const imageResponse = (type = "image/png") =>
  new Response(imageBytes, { headers: { "Content-Type": type } });

const stubPageWithImage = (
  fixtures: PageFixtures,
  response: () => Response = imageResponse,
) => stubRoutes(pageRoutes(fixtures), [{ url: imageUrl, handler: response }]);

const putsTo = (
  requests: { method: string; path: string; body: unknown }[],
  path: string,
) =>
  requests.find((request) => request.method === "PUT" && request.path === path);

const putBlobOf = (request: { body: unknown } | undefined) => {
  if (!(request?.body instanceof Blob)) throw new Error("Missing photo PUT");
  return request.body;
};

const fillLink = async (screen: Page, link: string) => {
  await screen
    .getByRole("textbox", { name: "Ссылка на изображение" })
    .fill(link);
};

test("retries a failed photo upload from the variant page", async () => {
  const routes = pageRoutes(catalogFixtures);
  let putCalls = 0;
  const requests = stubRoutes(
    {
      ...routes,
      "/api/material-variant/photo/{id}": {
        get: routes["/api/material-variant/photo/{id}"].get,
        put: () => {
          putCalls += 1;
          return putCalls === 1
            ? errorResponse(415, "Photo type is not supported")
            : { has_photo: true };
        },
      },
    },
    [{ url: imageUrl, handler: () => imageResponse() }],
  );
  const screen = await renderPage("/materials/material/11");

  await screen.getByRole("button", { name: "Добавить вариант" }).click();
  await screen.getByLabelText("Название").fill("Болт с фото");
  await screen.getByRole("combobox", { name: "Единица" }).click();
  await screen.getByRole("option", { name: "штука" }).click();
  await fillLink(screen, imageUrl);
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(
      screen.getByRole("heading", { name: "Вариант Болт с фото", level: 1 }),
    )
    .toBeInTheDocument();
  await expect
    .element(screen.getByText("Неподдерживаемый тип изображения."))
    .toBeInTheDocument();

  await screen.getByRole("button", { name: "Повторить загрузку фото" }).click();

  expect(putCalls).toBe(2);
  expect(
    putBlobOf(putsTo(requests, "/api/material-variant/photo/107")),
  ).toBeInstanceOf(Blob);
  await expect
    .element(screen.getByText("Неподдерживаемый тип изображения."))
    .not.toBeInTheDocument();
});

test("applies a linked photo when a variant is created", async () => {
  const requests = stubPageWithImage(catalogFixtures);
  const screen = await renderPage("/materials/material/11");

  await screen.getByRole("button", { name: "Добавить вариант" }).click();
  await screen.getByLabelText("Название").fill("Болт по ссылке");
  await screen.getByRole("combobox", { name: "Единица" }).click();
  await screen.getByRole("option", { name: "штука" }).click();
  await fillLink(screen, imageUrl);
  await screen.getByRole("button", { name: "Сохранить" }).click();

  const postIndex = requests.findIndex(
    (request) =>
      request.method === "POST" && request.path === "/api/material-variant",
  );
  expect(postIndex).toBeGreaterThanOrEqual(0);
  const put = putBlobOf(putsTo(requests, "/api/material-variant/photo/107"));
  expect(
    requests.findIndex((request) => request.method === "PUT"),
  ).toBeGreaterThan(postIndex);
  expect(put.size).toBe(imageBytes.length);
  expect(put.type).toBe("image/png");
  await expect
    .element(
      screen.getByRole("heading", { name: "Вариант Болт по ссылке", level: 1 }),
    )
    .toBeInTheDocument();
});

test("reports a malformed photo link without saving the variant", async () => {
  const requests = stubPageApi(catalogFixtures);
  const screen = await renderPage("/materials/material/11");

  await screen.getByRole("button", { name: "Добавить вариант" }).click();
  await screen.getByLabelText("Название").fill("Болт без ссылки");
  await screen.getByRole("combobox", { name: "Единица" }).click();
  await screen.getByRole("option", { name: "штука" }).click();
  await fillLink(screen, "не ссылка");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(screen.getByText("Введите корректную ссылку на изображение."))
    .toBeInTheDocument();
  expect(requests.filter((request) => request.method === "POST")).toHaveLength(
    0,
  );
  await expect
    .element(screen.getByLabelText("Название"))
    .toHaveValue("Болт без ссылки");
});

test("reports an unsupported linked image without saving the variant", async () => {
  const requests = stubPageWithImage(catalogFixtures, () =>
    imageResponse("application/pdf"),
  );
  const screen = await renderPage("/materials/material/11");

  await screen.getByRole("button", { name: "Добавить вариант" }).click();
  await screen.getByLabelText("Название").fill("Болт без фото");
  await screen.getByRole("combobox", { name: "Единица" }).click();
  await screen.getByRole("option", { name: "штука" }).click();
  await fillLink(screen, imageUrl);
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(screen.getByText("Неподдерживаемый тип изображения."))
    .toBeInTheDocument();
  expect(requests.filter((request) => request.method === "POST")).toHaveLength(
    0,
  );
});

test("reports a too large linked image without saving the variant", async () => {
  const tooLarge = new Blob([new ArrayBuffer(5 * 1024 * 1024 + 1)]);
  const requests = stubPageWithImage(
    catalogFixtures,
    () => new Response(tooLarge, { headers: { "Content-Type": "image/png" } }),
  );
  const screen = await renderPage("/materials/material/11");

  await screen.getByRole("button", { name: "Добавить вариант" }).click();
  await screen.getByLabelText("Название").fill("Болт без фото");
  await screen.getByRole("combobox", { name: "Единица" }).click();
  await screen.getByRole("option", { name: "штука" }).click();
  await fillLink(screen, imageUrl);
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(screen.getByText("Изображение больше 5 МБ."))
    .toBeInTheDocument();
  expect(requests.filter((request) => request.method === "POST")).toHaveLength(
    0,
  );
});

test("replaces the photo from a link when the variant is saved", async () => {
  const variant = catalogFixtures.variants[0];
  if (!variant) throw new Error("Missing variant fixture");
  const requests = stubPageWithImage({
    ...catalogFixtures,
    variants: [{ ...variant, has_photo: true }],
  });
  const screen = await renderPage("/materials/variant/100");

  await screen.getByRole("button", { name: "Редактировать" }).click();
  await fillLink(screen, imageUrl);
  await screen.getByRole("button", { name: "Сохранить" }).click();

  const patchIndex = requests.findIndex(
    (request) =>
      request.method === "PATCH" &&
      request.path === "/api/material-variant/100",
  );
  expect(patchIndex).toBeGreaterThanOrEqual(0);
  expect(
    putBlobOf(putsTo(requests, "/api/material-variant/photo/100")),
  ).toBeInstanceOf(Blob);
  expect(
    requests.findIndex((request) => request.method === "PUT"),
  ).toBeGreaterThan(patchIndex);
});

test("reports a bad photo link and keeps the existing photo on edit", async () => {
  const variant = catalogFixtures.variants[0];
  if (!variant) throw new Error("Missing variant fixture");
  const requests = stubPageApi({
    ...catalogFixtures,
    variants: [{ ...variant, has_photo: true }],
  });
  const screen = await renderPage("/materials/variant/100");

  await screen.getByRole("button", { name: "Редактировать" }).click();
  await fillLink(screen, "не ссылка");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(screen.getByText("Введите корректную ссылку на изображение."))
    .toBeInTheDocument();
  expect(
    requests.filter(
      (request) => request.method === "PATCH" || request.method === "PUT",
    ),
  ).toHaveLength(0);
  await expect
    .element(screen.getByAltText("Фото варианта"))
    .toBeInTheDocument();
});

test("uploads the linked image when it is the last photo source", async () => {
  const requests = stubPageWithImage(catalogFixtures);
  const screen = await renderPage("/materials/variant/100");

  await screen.getByRole("button", { name: "Редактировать" }).click();
  await userEvent.upload(
    screen.getByLabelText("Фото"),
    new File(["image"], "photo.png", { type: "image/png" }),
  );
  await fillLink(screen, imageUrl);
  await expect.element(screen.getByLabelText("Фото")).toHaveValue("");

  await screen.getByRole("button", { name: "Сохранить" }).click();

  expect(
    putBlobOf(putsTo(requests, "/api/material-variant/photo/100")).size,
  ).toBe(imageBytes.length);
});

test("uploads the picked file when it is the last photo source", async () => {
  const requests = stubPageWithImage(catalogFixtures);
  const screen = await renderPage("/materials/variant/100");

  await screen.getByRole("button", { name: "Редактировать" }).click();
  await fillLink(screen, imageUrl);
  await userEvent.upload(
    screen.getByLabelText("Фото"),
    new File(["image"], "photo.png", { type: "image/png" }),
  );
  await expect
    .element(screen.getByRole("textbox", { name: "Ссылка на изображение" }))
    .toHaveValue("");

  await screen.getByRole("button", { name: "Сохранить" }).click();

  expect(
    putBlobOf(putsTo(requests, "/api/material-variant/photo/100")).size,
  ).toBe("image".length);
});

test("applies a linked photo when a hidden variant is saved", async () => {
  const requests = stubPageWithImage(catalogFixtures);
  const screen = await renderPage("/materials/variant/102");

  await screen.getByRole("button", { name: "Переименовать" }).click();
  await fillLink(screen, imageUrl);
  await screen.getByRole("button", { name: "Сохранить" }).click();

  const patchIndex = requests.findIndex(
    (request) =>
      request.method === "PATCH" &&
      request.path === "/api/material-variant/102",
  );
  expect(patchIndex).toBeGreaterThanOrEqual(0);
  expect(
    putBlobOf(putsTo(requests, "/api/material-variant/photo/102")),
  ).toBeInstanceOf(Blob);
  expect(
    requests.findIndex((request) => request.method === "PUT"),
  ).toBeGreaterThan(patchIndex);
});
