import { generatePath } from "react-router";
import { expect, test } from "vitest";

import pathsRouter from "@/router/paths.router";
import { errorResponse, stubRoutes } from "@/test/apiStub.vitest";

import {
  pageRoutes,
  renderPage,
  stubPageApi,
  suppliesFixtures,
} from "../testHarness";

const detailPath = (id: number) =>
  generatePath(pathsRouter.supplierItem, { id: String(id) });

const supplier = {
  id: 5,
  name: "Столярный двор",
  description: "Оптовая база",
  url: "https://example.com",
  contact: "+7 000 000-00-00",
  created_at: "2026-01-01T00:00:00.000Z",
};

test("renders supplier details and edits them", async () => {
  const requests = stubPageApi({
    ...suppliesFixtures,
    suppliers: [supplier],
  });
  const screen = await renderPage(detailPath(5));

  await expect
    .element(screen.getByRole("heading", { name: "Столярный двор", level: 1 }))
    .toBeInTheDocument();
  await expect.element(screen.getByText("Оптовая база")).toBeInTheDocument();
  await expect
    .element(screen.getByText("Контакт: +7 000 000-00-00"))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("link", { name: "Ссылка" }))
    .toHaveAttribute("href", "https://example.com");

  await screen.getByRole("button", { name: "Редактировать" }).click();
  await screen.getByLabelText("Название").fill("Новый поставщик");
  await screen.getByLabelText("Описание").fill("Новое описание");
  await screen.getByLabelText("Ссылка").fill("https://new.example.com");
  await screen.getByLabelText("Контакт").fill("mail@example.com");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(screen.getByRole("heading", { name: "Новый поставщик", level: 1 }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByText("Поставщик сохранён"))
    .toBeInTheDocument();
  const request = requests.find((row) => row.method === "PATCH");
  expect(request?.path).toBe("/api/supplier/5");
  expect(request?.body).toEqual({
    name: "Новый поставщик",
    description: "Новое описание",
    url: "https://new.example.com",
    contact: "mail@example.com",
  });
});

test("creates a supplier and opens its page", async () => {
  const requests = stubPageApi({ ...suppliesFixtures, suppliers: [] });
  const screen = await renderPage(pathsRouter.supplierNew);

  await expect
    .element(screen.getByRole("heading", { name: "Добавить поставщика" }))
    .toBeInTheDocument();
  await screen.getByLabelText("Название").fill("Новый поставщик");
  await screen.getByLabelText("Описание").fill("Описание");
  await screen.getByLabelText("Ссылка").fill("https://example.com");
  await screen.getByLabelText("Контакт").fill("Контакт");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(screen.getByText("Поставщик создан"))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("heading", { name: "Новый поставщик", level: 1 }))
    .toBeInTheDocument();
  expect(
    requests.some(
      (request) =>
        request.method === "POST" && request.path === "/api/supplier",
    ),
  ).toBe(true);
});

test("shows a hidden supplier as restore only", async () => {
  stubPageApi({
    ...suppliesFixtures,
    suppliers: [
      {
        ...supplier,
        deleted_at: "2026-04-01T00:00:00.000Z",
      },
    ],
  });
  const screen = await renderPage(detailPath(5));

  await expect.element(screen.getByText("Скрыто")).toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Восстановить" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Редактировать" }))
    .not.toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Добавить поставку" }))
    .not.toBeInTheDocument();
});

test("restores a hidden supplier from its page", async () => {
  const requests = stubPageApi({
    ...suppliesFixtures,
    suppliers: [{ ...supplier, deleted_at: "2026-04-01T00:00:00.000Z" }],
  });
  const screen = await renderPage(detailPath(5));

  await screen.getByRole("button", { name: "Восстановить" }).click();

  await expect.element(screen.getByText("Восстановлено")).toBeInTheDocument();
  expect(
    requests.some(
      (request) =>
        request.method === "POST" && request.path === "/api/supplier/restore/5",
    ),
  ).toBe(true);
});

test("shows restore failure as a toast", async () => {
  const routes = pageRoutes({
    ...suppliesFixtures,
    suppliers: [{ ...supplier, deleted_at: "2026-04-01T00:00:00.000Z" }],
  });
  stubRoutes({
    ...routes,
    "/api/supplier/restore/{id}": {
      post: () => errorResponse(409, "NAME_ALREADY_EXISTS"),
    },
  });
  const screen = await renderPage(detailPath(5));

  await screen.getByRole("button", { name: "Восстановить" }).click();

  await expect
    .element(screen.getByText("Не удалось восстановить поставщика"))
    .toBeInTheDocument();
});

test("soft-deletes a referenced supplier and keeps it hidden on the page", async () => {
  stubPageApi(suppliesFixtures);
  const screen = await renderPage(detailPath(5));

  await screen.getByRole("button", { name: "Удалить" }).click();
  await screen.getByRole("button", { name: "Да" }).click();

  await expect.element(screen.getByText("Удалено")).toBeInTheDocument();
  await expect.element(screen.getByText("Скрыто").first()).toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Восстановить" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Редактировать" }))
    .not.toBeInTheDocument();
});

test("hard-deletes an unreferenced supplier and returns to suppliers", async () => {
  const requests = stubPageApi({
    ...suppliesFixtures,
    suppliers: [supplier],
    supplies: [],
  });
  const screen = await renderPage(detailPath(5));

  await screen.getByRole("button", { name: "Удалить" }).click();
  await screen.getByRole("button", { name: "Да" }).click();

  await expect.element(screen.getByText("Удалено")).toBeInTheDocument();
  expect(
    requests.some(
      (request) =>
        request.method === "DELETE" && request.path === "/api/supplier/5",
    ),
  ).toBe(true);
  await expect
    .element(screen.getByRole("heading", { name: "Поставщики" }))
    .toBeInTheDocument();
});

test("navigates to supply create with supplier prefilled", async () => {
  stubPageApi({
    ...suppliesFixtures,
    suppliers: [supplier],
  });
  const screen = await renderPage(detailPath(5));

  await screen.getByRole("button", { name: "Добавить поставку" }).click();

  await expect
    .element(screen.getByRole("heading", { name: "Добавить поставку" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByLabelText("Поставщик"))
    .toHaveValue("Столярный двор");
});
