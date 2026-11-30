import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { expect, test } from "vitest";
import { render } from "vitest-browser-react";

import type { Routes } from "@/test/apiStub";
import { stubRoutes } from "@/test/apiStub.vitest";

import useSupplyData, { useSupply } from "./useSupply";

const baseSupply = { unit: "meters" as const };

const routes = {
  "/api/supply": {
    get: () => [
      {
        ...baseSupply,
        id: 7,
        purchase_price: 24000,
        quantity: 8,
        remaining_quantity: 5,
        unit_purchase_cost: 3000,
        material_variant_id: 100,
        supplier_id: 5,
        created_at: "2026-01-01T00:00:00Z",
      },
      {
        ...baseSupply,
        id: 8,
        purchase_price: 5000,
        quantity: 1,
        remaining_quantity: 0,
        unit_purchase_cost: 5000,
        material_variant_id: 100,
        created_at: "2026-01-01T00:00:00Z",
        deleted_at: "2026-01-01T00:00:00Z",
      },
    ],
  },
} satisfies Routes;

test("returns non-deleted supplies and keeps deleted rows on the query", async () => {
  stubRoutes(routes);

  const Harness = () => {
    const { getActiveData, query } = useSupplyData({});

    return (
      <>
        <div data-testid="filtered">{getActiveData().length}</div>
        <div data-testid="raw">{query.data?.length ?? 0}</div>
      </>
    );
  };

  const screen = await render(
    <QueryClientProvider client={new QueryClient()}>
      <Harness />
    </QueryClientProvider>,
  );

  await expect.element(screen.getByTestId("filtered")).toHaveTextContent("1");
  await expect.element(screen.getByTestId("raw")).toHaveTextContent("2");
});

test("does not reuse a variant list cached under the detail id", async () => {
  const detail = {
    ...baseSupply,
    id: 100,
    purchase_price: 24000,
    quantity: 8,
    remaining_quantity: 5,
    unit_purchase_cost: 3000,
    material_variant_id: 100,
    supplier_id: 5,
    created_at: "2026-01-01T00:00:00Z",
  };
  const requests = stubRoutes({
    ...routes,
    "/api/supply/{id}": { get: () => detail },
  });
  const queryClient = new QueryClient();
  queryClient.setQueryData(["supply", 100], [{ ...detail, purchase_price: 1 }]);

  const Harness = () => {
    const { data } = useSupply(100);

    return <div data-testid="detail">{data?.purchase_price}</div>;
  };

  const screen = await render(
    <QueryClientProvider client={queryClient}>
      <Harness />
    </QueryClientProvider>,
  );

  await expect.element(screen.getByTestId("detail")).toHaveTextContent("24000");
  expect(requests).toContainEqual(
    expect.objectContaining({ method: "GET", path: "/api/supply/100" }),
  );
});
