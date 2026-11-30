import type { Meta, StoryObj } from "@storybook/react-vite";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router";

import AppLayout from "@/layout/App.layout";
import pathsRouter from "@/router/paths.router";

import { stubCatalogApi, suppliesFixtures } from "../catalogFixtures";

import CreateSupplierPage from ".";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false, gcTime: 0 } },
});

const meta = {
  title: "router/pages/MaterialPage/CreateSupplierPage",
  component: CreateSupplierPage,
  decorators: [
    (Story) => (
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={[pathsRouter.supplierNew]}>
          <Routes>
            <Route element={<AppLayout />}>
              <Route
                path={pathsRouter.material}
                element={<div>Материалы</div>}
              />
              <Route
                path={pathsRouter.suppliers}
                element={<div>Поставщики</div>}
              />
              <Route path={pathsRouter.supplierNew} element={<Story />} />
            </Route>
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    ),
  ],
  beforeEach: () => stubCatalogApi({ ...suppliesFixtures, suppliers: [] }),
  parameters: {
    layout: "fullscreen",
  },
} satisfies Meta<typeof CreateSupplierPage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
