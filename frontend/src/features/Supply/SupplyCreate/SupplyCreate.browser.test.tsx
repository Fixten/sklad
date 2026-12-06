import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryRouter, Link, RouterProvider } from "react-router";
import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";

import SupplyCreate from "@/features/Supply/SupplyCreate";
import useSupplyCreateForm, {
  SUPPLY_CREATE_DRAFT_KEY,
} from "@/features/Supply/SupplyCreate/useSupplyCreateForm";
import { supplyPageRoutes } from "@/features/Supply/testFixtures";
import { readFormDraft } from "@/lib/formDraft";
import SupplyPage from "@/router/pages/MaterialPage/SupplyPage";
import type { Routes } from "@/test/apiStub";
import { errorResponse, stubRoutes } from "@/test/apiStub.vitest";

import { renderSupply, selectDoska } from "./testHarness";

function SupplyCreateStory() {
  const { form, onSubmit, saveDraft, discardDraft } = useSupplyCreateForm();
  return (
    <SupplyCreate
      form={form}
      onSubmit={onSubmit}
      saveDraft={saveDraft}
      discardDraft={discardDraft}
    />
  );
}

type Screen = Awaited<ReturnType<typeof renderSupply>>;

const commitExisting = async (
  screen: Pick<Screen, "getByLabelText" | "getByRole">,
  label: string,
  name: string,
  index = 0,
) => {
  await screen.getByLabelText(label, { exact: true }).nth(index).click();
  await screen.getByRole("option", { name }).click();
};

async function selectPlywood(
  screen: Pick<Screen, "getByLabelText" | "getByRole">,
) {
  await commitExisting(screen, "Тип", "Пиломатериал");
  await commitExisting(screen, "Материал", "Дуб");
  await commitExisting(screen, "Вариант", "Лист фанеры");
}

async function fillDoskaSupply(
  screen: Pick<Screen, "getByLabelText" | "getByRole">,
) {
  await selectDoska(screen as Screen);
  await screen.getByLabelText("Количество").fill("2");
  await screen.getByLabelText("Цена закупки, всего").fill("500");
}

async function renderPage(
  options: {
    initialEntry?: string;
    routes?: Routes;
    clearStorage?: boolean;
  } = {},
) {
  if (options.clearStorage !== false) localStorage.clear();
  const requests = stubRoutes(options.routes ?? supplyPageRoutes);
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  const router = createMemoryRouter(
    [
      { path: "/materials/supply", element: <SupplyPage /> },
      { path: "/materials", element: <div>Материалы</div> },
    ],
    { initialEntries: [options.initialEntry ?? "/materials/supply"] },
  );

  const screen = await render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );

  return Object.assign(screen, { requests });
}

test("reports missing values on submit", async () => {
  localStorage.clear();
  const screen = await renderSupply(<SupplyCreateStory />, { form: false });

  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect.element(screen.getByText("Выберите")).toBeInTheDocument();
  await expect
    .element(screen.getByText("Укажите количество"))
    .toBeInTheDocument();
  await expect
    .element(screen.getByText("Укажите цену закупки"))
    .toBeInTheDocument();
  expect(
    screen.requests.find(
      (row) => row.method === "POST" && row.path === "/api/supply",
    ),
  ).toBeUndefined();
});

test("adds and removes rows but keeps the last row", async () => {
  localStorage.clear();
  const screen = await renderSupply(<SupplyCreateStory />, { form: false });

  await expect
    .element(screen.getByRole("button", { name: "Удалить строку 1" }))
    .not.toBeInTheDocument();

  await screen.getByRole("button", { name: "Добавить строку" }).click();
  await expect.element(screen.getByText("Вариант 2")).toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Удалить строку 1" }))
    .toBeInTheDocument();

  await screen.getByRole("button", { name: "Удалить строку 2" }).click();
  await expect.element(screen.getByText("Вариант 2")).not.toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Удалить строку 1" }))
    .not.toBeInTheDocument();
});

test("uses selected material and variant in row heading", async () => {
  localStorage.clear();
  const screen = await renderSupply(<SupplyCreateStory />, { form: false });

  await expect
    .element(screen.getByRole("heading", { name: "Вариант 1" }))
    .toBeInTheDocument();

  await selectDoska(screen);

  await expect
    .element(screen.getByRole("heading", { name: "Дуб - Доска 40 мм" }))
    .toBeInTheDocument();

  await screen.getByLabelText("Вариант").fill("");

  await expect
    .element(screen.getByRole("heading", { name: "Вариант 1" }))
    .toBeInTheDocument();
});

test("keeps collapsed row values in submission", async () => {
  localStorage.clear();
  const screen = await renderSupply(<SupplyCreateStory />, { form: false });

  await fillDoskaSupply(screen);

  const trigger = screen.getByRole("button", { name: "Дуб - Доска 40 мм" });
  trigger.element().focus();
  await userEvent.keyboard("{Space}");

  await expect.element(screen.getByLabelText("Количество")).not.toBeVisible();

  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect.element(screen.getByText("Материалы")).toBeInTheDocument();

  const request = screen.requests.find(
    (row) => row.method === "POST" && row.path === "/api/supply",
  );
  expect(request?.body).toMatchObject({
    items: [
      {
        material_variant_id: 100,
        quantity: 2,
        purchase_price: 500,
      },
    ],
  });
});

test("shows a pending label while the supply saves", async () => {
  localStorage.clear();
  const screen = await renderSupply(<SupplyCreateStory />, {
    form: false,
    routes: {
      ...supplyPageRoutes,
      "/api/supply": {
        get: () => [],
        post: () => new Promise<never>(() => undefined),
      },
    },
  });

  await fillDoskaSupply(screen);
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(screen.getByRole("button", { name: "Сохраняем…" }))
    .toBeInTheDocument();
});

test("shows the api error inline and keeps the values on a failed save", async () => {
  localStorage.clear();
  const screen = await renderSupply(<SupplyCreateStory />, {
    form: false,
    routes: {
      ...supplyPageRoutes,
      "/api/supply": {
        get: () => [],
        post: () => errorResponse(409, "Такой вариант уже существует"),
      },
    },
  });

  await fillDoskaSupply(screen);
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(screen.getByText("Такой вариант уже существует"))
    .toBeInTheDocument();
  await expect.element(screen.getByLabelText("Количество")).toHaveValue(2);
  await expect
    .element(screen.getByRole("button", { name: "Сохранить" }))
    .toBeInTheDocument();
});

test("prefills variant from query params", async () => {
  const screen = await renderPage({
    initialEntry: "/materials/supply?variant=100",
  });

  await expect
    .element(screen.getByLabelText("Тип"))
    .toHaveValue("Пиломатериал");
  await expect.element(screen.getByLabelText("Материал")).toHaveValue("Дуб");
  await expect
    .element(screen.getByLabelText("Вариант"))
    .toHaveValue("Доска 40 мм");
});

test("prefills supplier from query params", async () => {
  const screen = await renderPage({
    initialEntry: "/materials/supply?supplier=5",
  });

  await expect
    .element(screen.getByLabelText("Поставщик"))
    .toHaveValue("Столярный двор");
});

test("ignores unknown prefill params", async () => {
  const screen = await renderPage({
    initialEntry: "/materials/supply?variant=999&supplier=999",
  });

  await expect.element(screen.getByLabelText("Вариант")).toHaveValue("");
  await expect.element(screen.getByLabelText("Поставщик")).toHaveValue("");
});

test("auto-saves draft on blur but does not show restore button in current session", async () => {
  const screen = await renderPage();

  await screen.getByLabelText("Количество").fill("7");
  await userEvent.tab();

  expect(readFormDraft(SUPPLY_CREATE_DRAFT_KEY)).toBeTruthy();
  await expect
    .element(screen.getByRole("button", { name: "Восстановить черновик" }))
    .not.toBeInTheDocument();
});

test("leave guard offers explicit draft actions", async () => {
  localStorage.clear();
  const screen = await renderSupply(
    <>
      <Link to="/materials">Материалы</Link>
      <SupplyCreateStory />
    </>,
    { form: false },
  );

  await screen.getByLabelText("Количество").fill("2");
  await screen.getByRole("link", { name: "Материалы" }).click();

  await expect.element(screen.getByRole("dialog")).toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Сохранить черновик и уйти" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Уйти и сбросить форму" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Остаться" }))
    .toBeInTheDocument();
});

test("save draft and leave persists draft", async () => {
  localStorage.clear();
  const screen = await renderSupply(
    <>
      <Link to="/materials">Материалы</Link>
      <SupplyCreateStory />
    </>,
    { form: false },
  );

  await screen.getByLabelText("Количество").fill("2");
  await screen.getByRole("link", { name: "Материалы" }).click();
  await screen
    .getByRole("button", { name: "Сохранить черновик и уйти" })
    .click();

  await expect.element(screen.getByText("Материалы")).toBeInTheDocument();
  expect(readFormDraft(SUPPLY_CREATE_DRAFT_KEY)).toBeTruthy();
});

test("discard and leave clears draft", async () => {
  localStorage.clear();
  localStorage.setItem(
    SUPPLY_CREATE_DRAFT_KEY,
    JSON.stringify({
      version: 1,
      savedAt: "2026-01-01T00:00:00Z",
      values: {
        supplierId: "",
        description: "",
        rows: [
          {
            typeId: "",
            materialId: "",
            variantId: "",
            unit: "",
            quantity: "9",
            price: "",
            url: "",
          },
        ],
      },
    }),
  );
  const screen = await renderSupply(
    <>
      <Link to="/materials">Материалы</Link>
      <SupplyCreateStory />
    </>,
    { form: false },
  );

  await screen.getByLabelText("Количество").fill("2");
  await screen.getByRole("link", { name: "Материалы" }).click();
  await screen.getByRole("button", { name: "Уйти и сбросить форму" }).click();

  await expect.element(screen.getByText("Материалы")).toBeInTheDocument();
  expect(readFormDraft(SUPPLY_CREATE_DRAFT_KEY)).toBeUndefined();
});

test("stay keeps the form", async () => {
  localStorage.clear();
  const screen = await renderSupply(
    <>
      <Link to="/materials">Материалы</Link>
      <SupplyCreateStory />
    </>,
    { form: false },
  );

  await screen.getByLabelText("Количество").fill("2");
  await screen.getByRole("link", { name: "Материалы" }).click();
  await screen.getByRole("button", { name: "Остаться" }).click();

  await expect.element(screen.getByRole("dialog")).not.toBeInTheDocument();
  await expect.element(screen.getByLabelText("Количество")).toHaveValue(2);
});

test("hides restore button when current session overwrites previous draft", async () => {
  localStorage.setItem(
    SUPPLY_CREATE_DRAFT_KEY,
    JSON.stringify({
      version: 1,
      savedAt: "2026-01-01T00:00:00Z",
      values: {
        supplierId: "",
        description: "старый черновик",
        rows: [
          {
            typeId: "",
            materialId: "",
            variantId: "",
            unit: "",
            quantity: "1",
            price: "",
            url: "",
          },
        ],
      },
    }),
  );

  const screen = await renderPage({ clearStorage: false });
  await expect
    .element(screen.getByRole("button", { name: "Восстановить черновик" }))
    .toBeInTheDocument();

  await screen.getByLabelText("Количество").fill("7");
  await userEvent.tab();

  await expect
    .element(screen.getByRole("button", { name: "Восстановить черновик" }))
    .not.toBeInTheDocument();
  expect(readFormDraft(SUPPLY_CREATE_DRAFT_KEY)).toBeTruthy();
});

test("restores draft on empty form and clears storage", async () => {
  localStorage.clear();
  localStorage.setItem(
    SUPPLY_CREATE_DRAFT_KEY,
    JSON.stringify({
      version: 1,
      savedAt: "2026-01-01T00:00:00Z",
      values: {
        supplierId: "5",
        description: "черновик",
        rows: [
          {
            typeId: "1",
            materialId: "10",
            variantId: "100",
            unit: "meters",
            quantity: "7",
            price: "900",
            url: "https://example.com",
          },
        ],
      },
    }),
  );

  const screen = await renderPage({ clearStorage: false });
  const restore = screen.getByRole("button", { name: "Восстановить черновик" });
  await expect.element(restore).toBeInTheDocument();
  await restore.click();

  await expect
    .element(screen.getByLabelText("Поставщик"))
    .toHaveValue("Столярный двор");
  await expect
    .element(screen.getByLabelText("Описание"))
    .toHaveValue("черновик");
  await expect.element(screen.getByLabelText("Количество")).toHaveValue(7);
  await expect
    .element(screen.getByLabelText("Ссылка"))
    .toHaveValue("https://example.com");
  expect(readFormDraft(SUPPLY_CREATE_DRAFT_KEY)).toBeUndefined();
});

test("restoring a draft shows the photo of its variant", async () => {
  localStorage.clear();
  localStorage.setItem(
    SUPPLY_CREATE_DRAFT_KEY,
    JSON.stringify({
      version: 1,
      savedAt: "2026-01-01T00:00:00Z",
      values: {
        supplierId: "",
        description: "",
        rows: [
          {
            typeId: "1",
            materialId: "10",
            variantId: "103",
            unit: "pieces",
            quantity: "7",
            price: "900",
            url: "",
          },
        ],
      },
    }),
  );

  const screen = await renderPage({ clearStorage: false });
  await screen.getByRole("button", { name: "Восстановить черновик" }).click();

  await expect
    .element(screen.getByAltText("Фото варианта"))
    .toBeInTheDocument();
});

test("restore on prefilled form shows info toast and does not overwrite", async () => {
  localStorage.clear();
  localStorage.setItem(
    SUPPLY_CREATE_DRAFT_KEY,
    JSON.stringify({
      version: 1,
      savedAt: "2026-01-01T00:00:00Z",
      values: {
        supplierId: "6",
        description: "черновик",
        rows: [
          {
            typeId: "1",
            materialId: "10",
            variantId: "101",
            unit: "meters",
            quantity: "9",
            price: "100",
            url: "",
          },
        ],
      },
    }),
  );

  const screen = await renderPage({
    initialEntry: "/materials/supply?variant=100",
    clearStorage: false,
  });
  await expect
    .element(screen.getByLabelText("Вариант"))
    .toHaveValue("Доска 40 мм");

  await screen.getByRole("button", { name: "Восстановить черновик" }).click();

  await expect
    .element(screen.getByLabelText("Вариант"))
    .toHaveValue("Доска 40 мм");
  await expect.element(screen.getByLabelText("Поставщик")).toHaveValue("");
  expect(readFormDraft(SUPPLY_CREATE_DRAFT_KEY)).toBeTruthy();
});

test("successful submit clears draft", async () => {
  localStorage.clear();
  localStorage.setItem(
    SUPPLY_CREATE_DRAFT_KEY,
    JSON.stringify({
      version: 1,
      savedAt: "2026-01-01T00:00:00Z",
      values: {
        supplierId: "",
        description: "",
        rows: [
          {
            typeId: "",
            materialId: "",
            variantId: "",
            unit: "",
            quantity: "1",
            price: "",
            url: "",
          },
        ],
      },
    }),
  );

  const screen = await renderPage({ clearStorage: false });
  await fillDoskaSupply(screen);
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect.element(screen.getByText("Материалы")).toBeInTheDocument();
  expect(readFormDraft(SUPPLY_CREATE_DRAFT_KEY)).toBeUndefined();
});

test("keeps the unit as the manual chain's unit after the selection is cleared", async () => {
  localStorage.clear();
  const screen = await renderSupply(<SupplyCreateStory />, { form: false });

  await selectDoska(screen);
  const variant = screen.getByLabelText("Вариант");
  await variant.fill("Доска 50 мм");

  await expect.element(screen.getByText("метр")).toBeInTheDocument();
  await expect.element(screen.getByText("м")).toBeInTheDocument();
});

test("saves an existing variant picked through the fields", async () => {
  localStorage.clear();
  const screen = await renderSupply(<SupplyCreateStory />, { form: false });

  await commitExisting(screen, "Тип", "Пиломатериал");
  await commitExisting(screen, "Материал", "Дуб");
  await commitExisting(screen, "Вариант", "Доска 40 мм");
  await screen.getByLabelText("Количество").fill("2");
  await screen.getByLabelText("Цена закупки, всего").fill("500");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  const request = screen.requests.find(
    (row) => row.method === "POST" && row.path === "/api/supply",
  );
  expect(request?.body).toEqual({
    items: [
      {
        material_variant_id: 100,
        quantity: 2,
        purchase_price: 500,
      },
    ],
  });
});

test("prefills both variant and supplier from query params", async () => {
  const screen = await renderPage({
    initialEntry: "/materials/supply?variant=100&supplier=5",
  });

  await expect
    .element(screen.getByLabelText("Тип"))
    .toHaveValue("Пиломатериал");
  await expect
    .element(screen.getByLabelText("Вариант"))
    .toHaveValue("Доска 40 мм");
  await expect
    .element(screen.getByLabelText("Поставщик"))
    .toHaveValue("Столярный двор");
});

test("ignores deleted prefill params", async () => {
  const screen = await renderPage({
    initialEntry: "/materials/supply?variant=100&supplier=5",
    routes: {
      ...supplyPageRoutes,
      "/api/supplier": {
        get: () => [
          {
            id: 5,
            name: "Столярный двор",
            created_at: "2026-01-01T00:00:00Z",
            deleted_at: "2026-01-02T00:00:00Z",
          },
        ],
      },
      "/api/material-variant": {
        get: () => [
          {
            id: 100,
            name: "Доска 40 мм",
            unit: "meters",
            material_id: 10,
            created_at: "2026-01-01T00:00:00Z",
            has_photo: false,
            deleted_at: "2026-01-02T00:00:00Z",
          },
        ],
      },
    },
  });

  await expect.element(screen.getByLabelText("Вариант")).toHaveValue("");
  await expect.element(screen.getByLabelText("Поставщик")).toHaveValue("");
});

test("does not block navigation while the form is submitting", async () => {
  localStorage.clear();
  const screen = await renderSupply(
    <>
      <Link to="/materials">Материалы</Link>
      <SupplyCreateStory />
    </>,
    {
      form: false,
      routes: {
        ...supplyPageRoutes,
        "/api/supply": {
          get: () => [],
          post: () => new Promise<never>(() => undefined),
        },
      },
    },
  );

  await fillDoskaSupply(screen);
  await screen.getByRole("button", { name: "Сохранить" }).click();
  await expect
    .element(screen.getByRole("button", { name: "Сохраняем…" }))
    .toBeInTheDocument();

  await screen.getByRole("link", { name: "Материалы" }).click();

  await expect.element(screen.getByText("Материалы")).toBeInTheDocument();
  await expect.element(screen.getByRole("dialog")).not.toBeInTheDocument();
});

test("enters dimensions for a square-meter variant and submits the calculated quantity", async () => {
  localStorage.clear();
  const screen = await renderSupply(<SupplyCreateStory />, { form: false });

  await selectPlywood(screen);
  await screen.getByLabelText("Длина").fill("2");
  await screen.getByLabelText("Ширина").fill("2.5");
  await expect.element(screen.getByText("5 м²")).toBeInTheDocument();
  await screen.getByLabelText("Цена закупки, всего").fill("100");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  const request = screen.requests.find(
    (row) => row.method === "POST" && row.path === "/api/supply",
  );
  expect(request?.body).toMatchObject({
    items: [
      {
        material_variant_id: 103,
        quantity: 5,
        purchase_price: 100,
      },
    ],
  });
});

test("blocks saving when only one dimension is filled", async () => {
  localStorage.clear();
  const screen = await renderSupply(<SupplyCreateStory />, { form: false });

  await selectPlywood(screen);
  await screen.getByLabelText("Длина").fill("2");
  await screen.getByLabelText("Цена закупки, всего").fill("100");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(screen.getByText("Укажите длину и ширину до трёх знаков"))
    .toBeInTheDocument();
  expect(
    screen.requests.find(
      (row) => row.method === "POST" && row.path === "/api/supply",
    ),
  ).toBeUndefined();
});

test("restores dimension entries from a draft", async () => {
  localStorage.clear();
  localStorage.setItem(
    SUPPLY_CREATE_DRAFT_KEY,
    JSON.stringify({
      version: 1,
      savedAt: "2026-01-01T00:00:00Z",
      values: {
        supplierId: "",
        description: "",
        rows: [
          {
            typeId: "1",
            materialId: "10",
            variantId: "103",
            unit: "square_meters",
            quantity: "",
            length: "2",
            width: "2.5",
            price: "100",
            url: "",
          },
        ],
      },
    }),
  );

  const screen = await renderPage({ clearStorage: false });
  await screen.getByRole("button", { name: "Восстановить черновик" }).click();

  await expect.element(screen.getByLabelText("Длина")).toHaveValue(2);
  await expect.element(screen.getByLabelText("Ширина")).toHaveValue(2.5);
  await expect.element(screen.getByText("5 м²")).toBeInTheDocument();
});
