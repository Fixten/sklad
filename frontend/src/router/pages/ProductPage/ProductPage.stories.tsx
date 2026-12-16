import type { Meta, StoryObj } from "@storybook/react-vite";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router";
import { screen, userEvent } from "storybook/test";

import AppLayout from "@/layout/App.layout";
import pathsRouter from "@/router/paths.router";

import { productFixtures, stubProductsApi } from "./fixtures";

import ProductPage from "./index";

const meta = {
  component: ProductPage,
  decorators: [
    (Story) => {
      const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false, gcTime: 0 } },
      });

      return (
        <QueryClientProvider client={queryClient}>
          <MemoryRouter initialEntries={[pathsRouter.products]}>
            <Routes>
              <Route element={<AppLayout />}>
                <Route path={pathsRouter.products} element={<Story />} />
              </Route>
            </Routes>
          </MemoryRouter>
        </QueryClientProvider>
      );
    },
  ],
  beforeEach: () => stubProductsApi(productFixtures),
  parameters: {
    layout: "fullscreen",
  },
} satisfies Meta<typeof ProductPage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = {
  beforeEach: () => stubProductsApi({ ...productFixtures, items: [] }),
};

export const ActionsOpen: Story = {
  play: async () => {
    await userEvent.click(screen.getByPlaceholderText("Начать работу"));
  },
};
