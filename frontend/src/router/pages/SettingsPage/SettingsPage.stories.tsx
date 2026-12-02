import type { Meta, StoryObj } from "@storybook/react-vite";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router";
import { expect, screen, userEvent } from "storybook/test";

import AppLayout from "@/layout/App.layout";
import { createApiStub, errorResponse } from "@/test/apiStub";
import Toaster from "@ui/Toast";

import { settingsRow, stubSettingsApi } from "./fixtures";

import SettingsPage from "./index";

const meta = {
  component: SettingsPage,
  decorators: [
    (Story) => {
      const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false } },
      });

      return (
        <QueryClientProvider client={queryClient}>
          <MemoryRouter initialEntries={["/settings"]}>
            <Routes>
              <Route element={<AppLayout />}>
                <Route path="/settings" element={<Story />} />
              </Route>
            </Routes>
            <Toaster />
          </MemoryRouter>
        </QueryClientProvider>
      );
    },
  ],
  beforeEach: () => stubSettingsApi(0),
  parameters: {
    layout: "fullscreen",
  },
} satisfies Meta<typeof SettingsPage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Populated: Story = {
  beforeEach: () => stubSettingsApi(150000),
};

export const Loading: Story = {
  beforeEach: () => {
    const originalFetch = window.fetch.bind(window);
    const { fetch } = createApiStub({
      "/api/settings": { get: () => new Promise(() => undefined) },
    });
    window.fetch = fetch;
    return () => {
      window.fetch = originalFetch;
    };
  },
};

export const LoadError: Story = {
  beforeEach: () => {
    const originalFetch = window.fetch.bind(window);
    const { fetch } = createApiStub({
      "/api/settings": {
        get: () => errorResponse(500, "Server error"),
      },
    });
    window.fetch = fetch;
    return () => {
      window.fetch = originalFetch;
    };
  },
};

export const Saving: Story = {
  beforeEach: () => {
    const originalFetch = window.fetch.bind(window);
    const { fetch } = createApiStub({
      "/api/settings": {
        get: () => settingsRow(0),
        post: () => new Promise(() => undefined),
      },
    });
    window.fetch = fetch;
    return () => {
      window.fetch = originalFetch;
    };
  },
  play: async () => {
    const input = screen.getByLabelText("Стоимость часа работы");
    await userEvent.clear(input);
    await userEvent.type(input, "1500");
    await userEvent.click(screen.getByRole("button", { name: "Сохранить" }));
    await expect(
      screen.getByRole("button", { name: "Сохраняем" }),
    ).toBeInTheDocument();
  },
};

export const SaveSuccess: Story = {
  play: async () => {
    const input = screen.getByLabelText("Стоимость часа работы");
    await userEvent.clear(input);
    await userEvent.type(input, "1500");
    await userEvent.click(screen.getByRole("button", { name: "Сохранить" }));
    await expect(screen.getByText("Сохранено")).toBeInTheDocument();
  },
};
