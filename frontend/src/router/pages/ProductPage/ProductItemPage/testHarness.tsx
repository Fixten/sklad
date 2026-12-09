import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { generatePath, createMemoryRouter, RouterProvider } from "react-router";
import { render } from "vitest-browser-react";

import type { ProductItemDetailModel } from "@/features/ProductItem/ProductItem.model";
import { createFixtures } from "@/router/pages/ProductPage/CreateProductPage/testHarness";
import pathsRouter from "@/router/paths.router";
import type { RecordedRequest, Routes } from "@/test/apiStub";
import { stubRoutes } from "@/test/apiStub.vitest";
import Toaster from "@ui/Toast";

import { produceItem } from "./detailFixtures";

import ProductItemPage from "./index";

export interface PageFixtures {
  item?: ProductItemDetailModel;
}

export const detailRoutes = (fixtures: PageFixtures = {}): Routes => {
  const item = fixtures.item ?? produceItem;

  return {
    "/api/product/items/{id}": {
      get: () => item,
      patch: () => item,
      delete: () => ({ message: "deleted" }),
    },
    "/api/product/templates": { get: () => createFixtures.templates },
    "/api/material": { get: () => createFixtures.materials },
    "/api/material-variant": { get: () => createFixtures.variants },
    "/api/supply": { get: () => createFixtures.supplies },
  };
};

export const stubDetailPageApi = (fixtures: PageFixtures = {}) =>
  stubRoutes(detailRoutes(fixtures));

export const renderDetailPage = async (
  id = 1,
  requests: RecordedRequest[] = [],
) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  const path = generatePath(pathsRouter.productItem, { id: String(id) });
  const router = createMemoryRouter(
    [
      { path: pathsRouter.productItem, element: <ProductItemPage /> },
      { path: "*", element: <div>Другая страница</div> },
    ],
    { initialEntries: [path] },
  );

  const screen = await render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <Toaster />
    </QueryClientProvider>,
  );

  return Object.assign(screen, { requests, router });
};
