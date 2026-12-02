import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryRouter, RouterProvider } from "react-router";
import { expect } from "vitest";
import { render } from "vitest-browser-react";

import AppLayout from "@/layout/App.layout";
import pathsRouter from "@/router/paths.router";
import { stubRoutes } from "@/test/apiStub.vitest";
import Toaster from "@ui/Toast";

import {
  type PageFixtures,
  catalogFixtures,
  pageRoutes,
  suppliesFixtures,
} from "./catalogFixtures";
import CreateMaterialPage from "./CreateMaterialPage";
import CreateSupplierPage from "./CreateSupplierPage";
import CreateTypePage from "./CreateTypePage";
import CreateVariantPage from "./CreateVariantPage";
import MaterialCardPage from "./MaterialCardPage";
import SupplierPage from "./SupplierPage";
import SuppliersPage from "./SuppliersPage";
import SuppliesPage from "./SuppliesPage";
import SupplyCardPage from "./SupplyCardPage";
import SupplyPage from "./SupplyPage";
import TypePage from "./TypePage";
import VariantPage from "./VariantPage";

import MaterialPage from "./index";

export { type PageFixtures, catalogFixtures, pageRoutes, suppliesFixtures };

export const stubPageApi = (fixtures: PageFixtures = {}) =>
  stubRoutes(pageRoutes(fixtures));

export const renderPage = async (
  initialEntry: string = pathsRouter.material,
) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });

  const router = createMemoryRouter(
    [
      {
        element: <AppLayout />,
        children: [
          { path: pathsRouter.material, element: <MaterialPage /> },
          { path: pathsRouter.materialTypeNew, element: <CreateTypePage /> },
          {
            path: pathsRouter.materialItemNew,
            element: <CreateMaterialPage />,
          },
          {
            path: pathsRouter.materialVariantNew,
            element: <CreateVariantPage />,
          },
          { path: pathsRouter.supply, element: <SupplyPage /> },
          { path: pathsRouter.supplies, element: <SuppliesPage /> },
          { path: pathsRouter.supplyItem, element: <SupplyCardPage /> },
          { path: pathsRouter.suppliers, element: <SuppliersPage /> },
          { path: pathsRouter.supplierNew, element: <CreateSupplierPage /> },
          { path: pathsRouter.supplierItem, element: <SupplierPage /> },
          { path: pathsRouter.materialType, element: <TypePage /> },
          { path: pathsRouter.materialItem, element: <MaterialCardPage /> },
          { path: pathsRouter.materialVariant, element: <VariantPage /> },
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

export const openSupplyPage = async (screen: Page) => {
  await screen.getByPlaceholder("Начать работу").click();
  await screen.getByText("Добавить поставку").click();

  const heading = screen.getByRole("heading", { name: "Добавить поставку" });
  await expect.element(heading).toBeInTheDocument();

  return heading;
};
