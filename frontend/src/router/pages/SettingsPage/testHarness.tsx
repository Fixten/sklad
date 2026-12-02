import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryRouter, RouterProvider } from "react-router";
import { render } from "vitest-browser-react";

import AppLayout from "@/layout/App.layout";
import pathsRouter from "@/router/paths.router";
import Toaster from "@ui/Toast";

import SettingsPage from "./index";

export { settingsRow } from "./fixtures";

export const renderPage = async () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });

  const router = createMemoryRouter(
    [
      {
        element: <AppLayout />,
        children: [{ path: pathsRouter.settings, element: <SettingsPage /> }],
      },
    ],
    { initialEntries: [pathsRouter.settings] },
  );

  return render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <Toaster />
    </QueryClientProvider>,
  );
};
