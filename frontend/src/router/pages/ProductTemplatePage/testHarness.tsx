import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryRouter, RouterProvider } from "react-router";
import { render } from "vitest-browser-react";

import AppLayout from "@/layout/App.layout";
import pathsRouter from "@/router/paths.router";
import { stubRoutes } from "@/test/apiStub.vitest";
import Toaster from "@ui/Toast";

import {
  type PageFixtures,
  catalogFixtures,
  pageRoutes,
} from "./catalogFixtures";
import CreateProductTemplatePage from "./CreateProductTemplatePage";
import TemplateCardPage from "./TemplateCardPage";

import ProductTemplatePage from "./index";

export { catalogFixtures, pageRoutes };
export type { PageFixtures };

export const stubPageApi = (fixtures: PageFixtures = {}) =>
  stubRoutes(pageRoutes(fixtures));

export const renderPage = async (
  initialEntry: string = pathsRouter.products,
) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });

  const router = createMemoryRouter(
    [
      {
        element: <AppLayout />,
        children: [
          { path: pathsRouter.products, element: <ProductTemplatePage /> },
          {
            path: pathsRouter.productTemplateNew,
            element: <CreateProductTemplatePage />,
          },
          {
            path: pathsRouter.productTemplate,
            element: <TemplateCardPage />,
          },
        ],
      },
    ],
    { initialEntries: [initialEntry] },
  );

  return render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <Toaster />
    </QueryClientProvider>,
  );
};

export type Page = Awaited<ReturnType<typeof renderPage>>;
