import type { Meta, StoryObj } from "@storybook/react-vite";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { generatePath, MemoryRouter, Route, Routes } from "react-router";
import { screen, userEvent } from "storybook/test";

import AppLayout from "@/layout/App.layout";
import pathsRouter from "@/router/paths.router";

import { stubCatalogApi, suppliesFixtures } from "../catalogFixtures";

import SupplierPage from ".";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false, gcTime: 0 } },
});
const supplierPath = generatePath(pathsRouter.supplierItem, { id: "5" });

const fixtures = {
  ...suppliesFixtures,
  suppliers: [
    {
      id: 5,
      name: "Столярный двор",
      description: "Оптовая база",
      url: "https://example.com",
      contact: "+7 000 000-00-00",
      created_at: "2026-01-01T00:00:00.000Z",
    },
  ],
};

const meta = {
  title: "router/pages/MaterialPage/SupplierPage",
  component: SupplierPage,
  decorators: [
    (Story) => (
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={[supplierPath]}>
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
              <Route path={pathsRouter.supplierItem} element={<Story />} />
            </Route>
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    ),
  ],
  beforeEach: () => stubCatalogApi(fixtures),
  parameters: {
    layout: "fullscreen",
  },
} satisfies Meta<typeof SupplierPage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const View: Story = {};

export const Edit: Story = {
  play: async () => {
    await userEvent.click(
      await screen.findByRole("button", { name: "Редактировать" }),
    );
  },
};
