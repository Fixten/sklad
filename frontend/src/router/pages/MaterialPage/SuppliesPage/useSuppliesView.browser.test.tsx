import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { expect, test } from "vitest";
import { render } from "vitest-browser-react";

import type { SupplyModel } from "@/features/Supply/Supply.model";
import type { VariantModel } from "@/features/Variant/Variant.model";
import pathsRouter from "@/router/paths.router";
import { stubRoutes } from "@/test/apiStub.vitest";

import { pageRoutes, suppliesFixtures } from "../testHarness";

import useSuppliesView from "./useSuppliesView";

function Harness(props: {
  variantParam: string | null;
  initialShowHidden?: boolean;
}) {
  const [showHidden, setShowHidden] = useState(
    props.initialShowHidden ?? false,
  );
  const view = useSuppliesView(props.variantParam, showHidden);

  return (
    <>
      <div data-testid="loading">{String(view.loading)}</div>
      <div data-testid="count">{view.items.length}</div>
      <div data-testid="has-hidden">{String(view.hasHidden)}</div>
      <div data-testid="create-to">{view.createTo}</div>
      <div data-testid="variant">{view.variant?.name ?? ""}</div>
      <div data-testid="stock">{view.stock}</div>
      <div data-testid="query">{view.query}</div>
      <div data-testid="show-hidden">{String(showHidden)}</div>
      <div data-testid="ids">
        {view.items.map((item) => item.supply.id).join(",")}
      </div>
      <div data-testid="tos">{view.items.map((item) => item.to).join(",")}</div>
      <div data-testid="contexts">
        {view.items
          .map((item) =>
            [
              item.context.type?.name,
              item.context.material?.name,
              item.context.variant?.name,
              item.context.supplier?.name,
            ]
              .filter(Boolean)
              .join("|"),
          )
          .join(";;")}
      </div>
      <button onClick={() => view.setQuery("  ДЛЯ ПОЛА  ")}>search-desc</button>
      <button onClick={() => view.setQuery("лесная")}>search-supplier</button>
      <button onClick={() => view.setQuery("саморез")}>search-variant</button>
      <button onClick={() => view.setQuery("болт")}>search-material</button>
      <button onClick={() => view.setQuery("металл")}>search-type</button>
      <button onClick={() => view.setQuery("")}>search-clear</button>
      <button onClick={() => setShowHidden((value) => !value)}>
        toggle-hidden
      </button>
    </>
  );
}

function renderHarness(props: {
  variantParam: string | null;
  initialShowHidden?: boolean;
  routes?: ReturnType<typeof pageRoutes>;
}) {
  stubRoutes(props.routes ?? pageRoutes(suppliesFixtures));

  return render(
    <QueryClientProvider client={new QueryClient()}>
      <Harness
        variantParam={props.variantParam}
        initialShowHidden={props.initialShowHidden}
      />
    </QueryClientProvider>,
  );
}

test("returns active items with context, detail to, and default createTo", async () => {
  const screen = await renderHarness({ variantParam: null });

  await expect
    .element(screen.getByTestId("loading"))
    .toHaveTextContent("false");
  await expect.element(screen.getByTestId("count")).toHaveTextContent("3");
  await expect
    .element(screen.getByTestId("ids"))
    .toHaveTextContent("200,201,202");
  await expect
    .element(screen.getByTestId("tos"))
    .toHaveTextContent(
      "/materials/supplies/200,/materials/supplies/201,/materials/supplies/202",
    );
  await expect
    .element(screen.getByTestId("contexts"))
    .toHaveTextContent(
      "Древесина|Доска сосна|Доска 100x20|Столярный двор;;Древесина|Доска сосна|Доска 100x20;;Металл|Болт|Саморез 35|Лесная база",
    );
  await expect
    .element(screen.getByTestId("create-to"))
    .toHaveTextContent(pathsRouter.supply);
});

test("filters by variant and computes stock from active rows only", async () => {
  const screen = await renderHarness({
    variantParam: "100",
    routes: pageRoutes({
      ...suppliesFixtures,
      supplies: [
        ...(suppliesFixtures.supplies ?? []),
        {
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
          remaining_quantity: 9,
          deleted_at: "2026-04-01T00:00:00.000Z",
        },
      ],
    }),
  });

  await expect
    .element(screen.getByTestId("loading"))
    .toHaveTextContent("false");
  await expect.element(screen.getByTestId("ids")).toHaveTextContent("200,201");
  await expect
    .element(screen.getByTestId("variant"))
    .toHaveTextContent("Доска 100x20");
  await expect.element(screen.getByTestId("stock")).toHaveTextContent("7");
  await expect
    .element(screen.getByTestId("create-to"))
    .toHaveTextContent(`${pathsRouter.supply}?variant=100`);
});

test("search matches description, supplier, variant, material, type and trims case", async () => {
  const screen = await renderHarness({ variantParam: null });
  await expect
    .element(screen.getByTestId("loading"))
    .toHaveTextContent("false");

  await screen.getByRole("button", { name: "search-desc" }).click();
  await expect.element(screen.getByTestId("ids")).toHaveTextContent("200");

  await screen.getByRole("button", { name: "search-supplier" }).click();
  await expect.element(screen.getByTestId("ids")).toHaveTextContent("202");

  await screen.getByRole("button", { name: "search-variant" }).click();
  await expect.element(screen.getByTestId("ids")).toHaveTextContent("202");

  await screen.getByRole("button", { name: "search-material" }).click();
  await expect.element(screen.getByTestId("ids")).toHaveTextContent("202");

  await screen.getByRole("button", { name: "search-type" }).click();
  await expect.element(screen.getByTestId("ids")).toHaveTextContent("202");

  await screen.getByRole("button", { name: "search-clear" }).click();
  await expect
    .element(screen.getByTestId("ids"))
    .toHaveTextContent("200,201,202");
});

test("hidden toggle uses search-matched rows and controls visible items", async () => {
  const screen = await renderHarness({
    variantParam: null,
    routes: pageRoutes({
      ...suppliesFixtures,
      supplies: [
        ...(suppliesFixtures.supplies ?? []),
        {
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
        },
      ],
    }),
  });

  await expect
    .element(screen.getByTestId("loading"))
    .toHaveTextContent("false");
  await expect
    .element(screen.getByTestId("ids"))
    .toHaveTextContent("200,201,202");
  await expect
    .element(screen.getByTestId("has-hidden"))
    .toHaveTextContent("true");

  await screen.getByRole("button", { name: "toggle-hidden" }).click();
  await expect
    .element(screen.getByTestId("ids"))
    .toHaveTextContent("200,201,202,299");

  await screen.getByRole("button", { name: "search-desc" }).click();
  await expect.element(screen.getByTestId("ids")).toHaveTextContent("200");
  await expect
    .element(screen.getByTestId("has-hidden"))
    .toHaveTextContent("false");
});

test("createTo resolves known variant", async () => {
  const screen = await renderHarness({ variantParam: "100" });

  await expect
    .element(screen.getByTestId("loading"))
    .toHaveTextContent("false");
  await expect
    .element(screen.getByTestId("create-to"))
    .toHaveTextContent(`${pathsRouter.supply}?variant=100`);
});

test("createTo falls back for unknown variant after load", async () => {
  const screen = await renderHarness({ variantParam: "999" });

  await expect
    .element(screen.getByTestId("loading"))
    .toHaveTextContent("false");
  await expect
    .element(screen.getByTestId("create-to"))
    .toHaveTextContent(pathsRouter.supply);
});

test("loading combines query loadings", async () => {
  let resolveSupply!: (rows: SupplyModel[]) => void;
  const deferred = new Promise<SupplyModel[]>((resolve) => {
    resolveSupply = resolve;
  });
  const routes = pageRoutes(suppliesFixtures);
  const screen = await renderHarness({
    variantParam: null,
    routes: {
      ...routes,
      "/api/supply": { get: () => deferred as unknown as SupplyModel[] },
    },
  });

  await expect.element(screen.getByTestId("loading")).toHaveTextContent("true");

  resolveSupply(suppliesFixtures.supplies ?? []);

  await expect
    .element(screen.getByTestId("loading"))
    .toHaveTextContent("false");
});

test("createTo preserves variantParam while variants are loading", async () => {
  let resolveVariants!: (rows: VariantModel[]) => void;
  const deferred = new Promise<VariantModel[]>((resolve) => {
    resolveVariants = resolve;
  });
  const routes = pageRoutes(suppliesFixtures);
  const screen = await renderHarness({
    variantParam: "100",
    routes: {
      ...routes,
      "/api/material-variant": {
        ...routes["/api/material-variant"],
        get: () => deferred as unknown as VariantModel[],
      },
    },
  });

  await expect.element(screen.getByTestId("loading")).toHaveTextContent("true");
  await expect
    .element(screen.getByTestId("create-to"))
    .toHaveTextContent(`${pathsRouter.supply}?variant=100`);

  resolveVariants(suppliesFixtures.variants ?? []);

  await expect
    .element(screen.getByTestId("loading"))
    .toHaveTextContent("false");
  await expect
    .element(screen.getByTestId("create-to"))
    .toHaveTextContent(`${pathsRouter.supply}?variant=100`);
});
