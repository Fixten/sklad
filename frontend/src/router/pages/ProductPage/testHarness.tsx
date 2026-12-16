import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactElement } from "react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { render } from "vitest-browser-react";

import { stubRoutes } from "@/test/apiStub.vitest";
import Toaster from "@ui/Toast";

import {
  type PageFixtures,
  catalogFixtures,
  pageRoutes,
} from "./catalogFixtures";

export { catalogFixtures, pageRoutes };
export type { PageFixtures };

export const stubPageApi = (fixtures: PageFixtures = {}) =>
  stubRoutes(pageRoutes(fixtures));

export const renderPage = async (
  element: ReactElement,
  path: string,
  initialEntry: string = path,
) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });

  const router = createMemoryRouter([{ path, element }], {
    initialEntries: [initialEntry],
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <Toaster />
    </QueryClientProvider>,
  );
};

export type Page = Awaited<ReturnType<typeof renderPage>>;
