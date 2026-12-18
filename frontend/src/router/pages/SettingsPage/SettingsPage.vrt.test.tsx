import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";

import { errorResponse, stubRoutes } from "@/test/apiStub.vitest";

import { renderPage, settingsRow } from "./testHarness";

const viewport = () => page.elementLocator(document.body);

test("renders default settings", async () => {
  stubRoutes({
    "/api/settings": { get: () => settingsRow(0) },
  });
  await renderPage();

  await expect
    .element(page.getByLabelText("Стоимость часа работы"))
    .toHaveValue("0");
  await expect(viewport()).toMatchScreenshot();
});

test("renders populated settings", async () => {
  stubRoutes({
    "/api/settings": { get: () => settingsRow(150000) },
  });
  await renderPage();

  await expect
    .element(page.getByLabelText("Стоимость часа работы"))
    .toHaveValue("1500");
  await expect(viewport()).toMatchScreenshot();
});

test("renders loading state", async () => {
  stubRoutes({
    "/api/settings": {
      get: () => new Promise(() => undefined),
    },
  });
  await renderPage();

  await expect
    .element(page.getByRole("button", { name: "Сохранить" }))
    .not.toBeInTheDocument();
  await expect(viewport()).toMatchScreenshot();
});

test("renders load error", async () => {
  stubRoutes({
    "/api/settings": {
      get: () => errorResponse(500, "Server error"),
    },
  });
  await renderPage();

  await expect
    .element(page.getByText("Не удалось загрузить настройки"))
    .toBeInTheDocument();
  await expect(viewport()).toMatchScreenshot();
});

test("renders saving state", async () => {
  stubRoutes({
    "/api/settings": {
      get: () => settingsRow(0),
      post: () => new Promise(() => undefined),
    },
  });
  const screen = await renderPage();
  const input = screen.getByLabelText("Стоимость часа работы");

  await expect.element(input).toHaveValue("0");
  await userEvent.clear(input);
  await userEvent.fill(input, "1500");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(screen.getByRole("button", { name: "Сохраняем" }))
    .toBeInTheDocument();
  await expect(viewport()).toMatchScreenshot();
});

test("renders save failure", async () => {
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
  await expect(viewport()).toMatchScreenshot();
});
