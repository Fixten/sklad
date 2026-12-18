import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";

import { errorResponse, stubRoutes } from "@/test/apiStub.vitest";

import { settingsRow } from "./fixtures";
import { renderPage } from "./testHarness";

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

  await expect.element(input).toHaveValue("0");
  await userEvent.clear(input);
  await userEvent.fill(input, "1500");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect.element(screen.getByText("Сохранено")).toBeInTheDocument();
  await expect.element(input).toHaveValue("1500");
  expect(requests).toContainEqual(
    expect.objectContaining({
      method: "POST",
      path: "/api/settings",
      body: { work_hour_cost: 150000 },
    }),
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

  await expect.element(input).toHaveValue("0");
  await userEvent.clear(input);
  await userEvent.fill(input, "2000");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect.element(screen.getByText("Server error")).toBeInTheDocument();
  await expect.element(input).toHaveValue("2000");
});
