import type { Meta, StoryObj } from "@storybook/react-vite";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { generatePath, MemoryRouter, Route, Routes } from "react-router";
import { screen, userEvent } from "storybook/test";

import AppLayout from "@/layout/App.layout";
import pathsRouter from "@/router/paths.router";

import { stubCatalogApi, suppliesFixtures } from "../catalogFixtures";

import SupplyCardPage from ".";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false, gcTime: 0 } },
});
const supplyPath = generatePath(pathsRouter.supplyItem, { supplyId: "200" });

const meta = {
  title: "router/pages/MaterialPage/SupplyCardPage",
  component: SupplyCardPage,
  decorators: [
    (Story, context) => (
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={[context.parameters.entry ?? supplyPath]}>
          <Routes>
            <Route element={<AppLayout />}>
              <Route
                path={pathsRouter.material}
                element={<div>Материалы</div>}
              />
              <Route
                path={pathsRouter.supplies}
                element={<div>Поставки</div>}
              />
              <Route path={pathsRouter.supplyItem} element={<Story />} />
            </Route>
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    ),
  ],
  beforeEach: () => stubCatalogApi(suppliesFixtures),
  parameters: {
    layout: "fullscreen",
  },
} satisfies Meta<typeof SupplyCardPage>;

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
