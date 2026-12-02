import type { Meta, StoryObj } from "@storybook/react-vite";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router";

import AppLayout from "@/layout/App.layout";
import pathsRouter from "@/router/paths.router";

import { stubSuppliersApi } from "./fixtures";

import SuppliersPage from ".";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false, gcTime: 0 } },
});

const meta = {
  title: "router/pages/MaterialPage/SuppliersPage",
  component: SuppliersPage,
  decorators: [
    (Story) => (
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={[pathsRouter.suppliers]}>
          <Routes>
            <Route element={<AppLayout />}>
              <Route
                path={pathsRouter.material}
                element={<div>Материалы</div>}
              />
              <Route path={pathsRouter.suppliers} element={<Story />} />
            </Route>
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    ),
  ],
  beforeEach: () => stubSuppliersApi(),
  parameters: {
    layout: "fullscreen",
  },
} satisfies Meta<typeof SuppliersPage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = {
  beforeEach: () => stubSuppliersApi([]),
};
