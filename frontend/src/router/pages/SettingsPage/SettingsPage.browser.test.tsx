import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryRouter, RouterProvider } from "react-router";
import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";

import pathsRouter from "@/router/paths.router";
import { errorResponse, stubRoutes } from "@/test/apiStub.vitest";
import Toaster from "@ui/Toast";

import SettingsPage from "./index";

interface SettingsRow {
  id: number;
  work_hour_cost: number;
  created_at: string;
  updated_at?: string | null;
  deleted_at?: string | null;
}

const settingsRow = (workHourCost: number): SettingsRow => ({
  id: 1,
  work_hour_cost: workHourCost,
  created_at: "2026-01-01T00:00:00.000Z",
  updated_at: "2026-01-01T00:00:00.000Z",
  deleted_at: null,
});

const renderPage = async () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });

  const router = createMemoryRouter(
    [{ path: pathsRouter.settings, element: <SettingsPage /> }],
    { initialEntries: [pathsRouter.settings] },
  );

  return render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <Toaster />
    </QueryClientProvider>,
  );
};

test("loads the current labor cost", async () => {
  stubRoutes({
    "/api/settings": {
      get: () => settingsRow(150000),
    },
  });

  const screen = await renderPage();

  await expect
    .element(screen.getByRole("heading", { name: "Настройки" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByLabelText("Стоимость часа работы"))
    .toHaveValue(1500);
  await expect.element(screen.getByText("руб./час")).toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Сохранить" }))
    .toBeInTheDocument();
});

test("shows loading state while settings load", async () => {
  let resolveGet: (row: SettingsRow) => void = () => undefined;
  const getPromise = new Promise<SettingsRow>((resolve) => {
    resolveGet = resolve;
  });
  stubRoutes({
    "/api/settings": {
      get: () => getPromise,
    },
  });

  const screen = await renderPage();

  await expect.element(screen.getByLabelText("Загрузка")).toBeInTheDocument();

  resolveGet(settingsRow(150000));

  await expect
    .element(screen.getByLabelText("Стоимость часа работы"))
    .toHaveValue(1500);
});

test("shows 0 when labor cost was not configured", async () => {
  stubRoutes({
    "/api/settings": {
      get: () => settingsRow(0),
    },
  });

  const screen = await renderPage();

  await expect
    .element(screen.getByLabelText("Стоимость часа работы"))
    .toHaveValue(0);
});

test("saves integer rubles as kopecks and shows success", async () => {
  let current = settingsRow(0);
  const requests = stubRoutes({
    "/api/settings": {
      get: () => current,
      post: ({ body }) => {
        current = settingsRow(body.work_hour_cost);

        return current;
      },
    },
  });

  const screen = await renderPage();
  const input = screen.getByLabelText("Стоимость часа работы");

  await expect.element(input).toHaveValue(0);
  await userEvent.clear(input);
  await userEvent.fill(input, "1500");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect.element(screen.getByText("Сохранено")).toBeInTheDocument();
  await expect.element(input).toHaveValue(1500);
  expect(requests).toContainEqual(
    expect.objectContaining({
      method: "POST",
      path: "/api/settings",
      body: { work_hour_cost: 150000 },
    }),
  );
});

test("shows pending save state while request is in flight", async () => {
  let current = settingsRow(0);
  let resolvePost: (row: SettingsRow) => void = () => undefined;
  const postPromise = new Promise<SettingsRow>((resolve) => {
    resolvePost = resolve;
  });
  stubRoutes({
    "/api/settings": {
      get: () => current,
      post: ({ body }) => {
        current = settingsRow(body.work_hour_cost);
        return postPromise;
      },
    },
  });

  const screen = await renderPage();
  const input = screen.getByLabelText("Стоимость часа работы");

  await expect.element(input).toHaveValue(0);
  await userEvent.clear(input);
  await userEvent.fill(input, "1500");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(screen.getByRole("button", { name: "Сохраняем" }))
    .toBeInTheDocument();

  resolvePost(current);

  await expect
    .element(screen.getByRole("button", { name: "Сохранить" }))
    .toBeInTheDocument();
});

test("rejects empty, fractional and negative values", async () => {
  const requests = stubRoutes({
    "/api/settings": {
      get: () => settingsRow(0),
    },
  });

  const screen = await renderPage();
  const input = screen.getByLabelText("Стоимость часа работы");
  const save = screen.getByRole("button", { name: "Сохранить" });

  await expect.element(input).toHaveValue(0);

  await userEvent.clear(input);
  await save.click();
  await expect
    .element(screen.getByText("Укажите стоимость"))
    .toBeInTheDocument();

  await userEvent.fill(input, "1.5");
  await save.click();
  await expect
    .element(screen.getByText("Введите целое число рублей"))
    .toBeInTheDocument();

  await userEvent.clear(input);
  await userEvent.fill(input, "-1");
  await save.click();
  await expect
    .element(screen.getByText("Введите целое число рублей"))
    .toBeInTheDocument();

  expect(requests.filter((request) => request.method === "POST")).toHaveLength(
    0,
  );
});

test("keeps entered value and shows error when save fails", async () => {
  stubRoutes({
    "/api/settings": {
      get: () => settingsRow(0),
      post: () => errorResponse(500, "Server error"),
    },
  });

  const screen = await renderPage();
  const input = screen.getByLabelText("Стоимость часа работы");

  await expect.element(input).toHaveValue(0);
  await userEvent.clear(input);
  await userEvent.fill(input, "2000");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect.element(screen.getByText("Server error")).toBeInTheDocument();
  await expect.element(input).toHaveValue(2000);
});
