import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryRouter, RouterProvider } from "react-router";
import { render } from "vitest-browser-react";

import pathsRouter from "@/router/paths.router";
import type { RecordedRequest } from "@/test/apiStub";
import { stubRoutes } from "@/test/apiStub.vitest";

import { pageRoutes, type PageFixtures } from "./fixtures";

import ProductPage from "./index";

export { pageRoutes, productFixtures } from "./fixtures";
export type { PageFixtures };

export const stubPageApi = (fixtures: PageFixtures = {}) =>
  stubRoutes(pageRoutes(fixtures));

export const renderPage = async (requests: RecordedRequest[] = []) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });

  const router = createMemoryRouter(
    [
      { path: pathsRouter.products, element: <ProductPage /> },
      { path: "*", element: <div>Другая страница</div> },
    ],
    { initialEntries: [pathsRouter.products] },
  );

  const screen = await render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );

  return Object.assign(screen, { requests, router });
};
