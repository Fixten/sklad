import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";

import { errorResponse, stubRoutes } from "@/test/apiStub.vitest";

import {
  type Page,
  type PageFixtures,
  catalogFixtures,
  pageRoutes,
  renderPage,
  stubPageApi,
} from "../../testHarness";

const imageUrl = "https://images.example.com/cat.png";
const imageBytes = "image-bytes";

const imageResponse = (type = "image/png") =>
  new Response(imageBytes, { headers: { "Content-Type": type } });

const stubPageWithImage = (
  fixtures: PageFixtures,
  response: () => Response = imageResponse,
) => stubRoutes(pageRoutes(fixtures), [{ url: imageUrl, handler: response }]);

const putsTo = (
  requests: { method: string; path: string; body: unknown }[],
  path: string,
) =>
  requests.find((request) => request.method === "PUT" && request.path === path);

const putBlobOf = (request: { body: unknown } | undefined) => {
  if (!(request?.body instanceof Blob)) throw new Error("Missing photo PUT");
  return request.body;
};

const fillLink = async (screen: Page, link: string) => {
  await screen
    .getByRole("textbox", { name: "Ссылка на изображение" })
    .fill(link);
};

test("removes an existing photo only when the variant is saved", async () => {
  const variant = catalogFixtures.variants[0];
  if (!variant) throw new Error("Missing variant fixture");
  const requests = stubPageApi({
    ...catalogFixtures,
    variants: [{ ...variant, has_photo: true }],
  });
  const screen = await renderPage("/materials/variant/100");

  await screen.getByRole("button", { name: "Редактировать" }).click();
  await screen.getByRole("button", { name: "Удалить фото" }).click();

  expect(
    requests.some(
      (request) =>
        request.method === "DELETE" &&
        request.path.startsWith("/api/material-variant/photo/"),
    ),
  ).toBe(false);

  await screen.getByRole("button", { name: "Сохранить" }).click();

  expect(
    requests.some(
      (request) =>
        request.method === "DELETE" &&
        request.path === "/api/material-variant/photo/100",
    ),
  ).toBe(true);
  await expect
    .element(screen.getByAltText("Фото варианта"))
    .not.toBeInTheDocument();
});

test("applies a selected photo only when the variant is saved", async () => {
  const requests = stubPageApi(catalogFixtures);
  const screen = await renderPage("/materials/variant/100");

  await screen.getByRole("button", { name: "Редактировать" }).click();
  await userEvent.upload(
    screen.getByLabelText("Фото"),
    new File(["image"], "photo.png", { type: "image/png" }),
  );

  expect(requests.some((request) => request.path.includes("/photo"))).toBe(
    false,
  );

  await screen.getByRole("button", { name: "Сохранить" }).click();

  expect(
    requests.some(
      (request) =>
        request.method === "PUT" &&
        request.path === "/api/material-variant/photo/100",
    ),
  ).toBe(true);
});

test("retries a failed photo upload from the variant page", async () => {
  const routes = pageRoutes(catalogFixtures);
  let putCalls = 0;
  const requests = stubRoutes(
    {
      ...routes,
      "/api/material-variant/photo/{id}": {
        get: routes["/api/material-variant/photo/{id}"].get,
        put: () => {
          putCalls += 1;
          return putCalls === 1
            ? errorResponse(415, "Photo type is not supported")
            : { has_photo: true };
        },
      },
    },
    [{ url: imageUrl, handler: () => imageResponse() }],
  );
  const screen = await renderPage("/materials/material/11");

  await screen.getByRole("button", { name: "Добавить вариант" }).click();
  await screen.getByLabelText("Название").fill("Болт с фото");
  await screen.getByRole("combobox", { name: "Единица" }).click();
  await screen.getByRole("option", { name: "штука" }).click();
  await fillLink(screen, imageUrl);
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(
      screen.getByRole("heading", { name: "Вариант Болт с фото", level: 1 }),
    )
    .toBeInTheDocument();
  await expect
    .element(screen.getByText("Неподдерживаемый тип изображения."))
    .toBeInTheDocument();

  await screen.getByRole("button", { name: "Повторить загрузку фото" }).click();

  expect(putCalls).toBe(2);
  expect(
    putBlobOf(putsTo(requests, "/api/material-variant/photo/107")),
  ).toBeInstanceOf(Blob);
  await expect
    .element(screen.getByText("Неподдерживаемый тип изображения."))
    .not.toBeInTheDocument();
});

test("applies a linked photo when a variant is created", async () => {
  const requests = stubPageWithImage(catalogFixtures);
  const screen = await renderPage("/materials/material/11");

  await screen.getByRole("button", { name: "Добавить вариант" }).click();
  await screen.getByLabelText("Название").fill("Болт по ссылке");
  await screen.getByRole("combobox", { name: "Единица" }).click();
  await screen.getByRole("option", { name: "штука" }).click();
  await fillLink(screen, imageUrl);
  await screen.getByRole("button", { name: "Сохранить" }).click();

  const postIndex = requests.findIndex(
    (request) =>
      request.method === "POST" && request.path === "/api/material-variant",
  );
  expect(postIndex).toBeGreaterThanOrEqual(0);
  const put = putBlobOf(putsTo(requests, "/api/material-variant/photo/107"));
  expect(
    requests.findIndex((request) => request.method === "PUT"),
  ).toBeGreaterThan(postIndex);
  expect(put.size).toBe(imageBytes.length);
  expect(put.type).toBe("image/png");
  await expect
    .element(
      screen.getByRole("heading", { name: "Вариант Болт по ссылке", level: 1 }),
    )
    .toBeInTheDocument();
});

test("reports a malformed photo link without saving the variant", async () => {
  const requests = stubPageApi(catalogFixtures);
  const screen = await renderPage("/materials/material/11");

  await screen.getByRole("button", { name: "Добавить вариант" }).click();
  await screen.getByLabelText("Название").fill("Болт без ссылки");
  await screen.getByRole("combobox", { name: "Единица" }).click();
  await screen.getByRole("option", { name: "штука" }).click();
  await fillLink(screen, "не ссылка");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(screen.getByText("Введите корректную ссылку на изображение."))
    .toBeInTheDocument();
  expect(requests.filter((request) => request.method === "POST")).toHaveLength(
    0,
  );
  await expect
    .element(screen.getByLabelText("Название"))
    .toHaveValue("Болт без ссылки");
});

test("reports an unsupported linked image without saving the variant", async () => {
  const requests = stubPageWithImage(catalogFixtures, () =>
    imageResponse("application/pdf"),
  );
  const screen = await renderPage("/materials/material/11");

  await screen.getByRole("button", { name: "Добавить вариант" }).click();
  await screen.getByLabelText("Название").fill("Болт без фото");
  await screen.getByRole("combobox", { name: "Единица" }).click();
  await screen.getByRole("option", { name: "штука" }).click();
  await fillLink(screen, imageUrl);
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(screen.getByText("Неподдерживаемый тип изображения."))
    .toBeInTheDocument();
  expect(requests.filter((request) => request.method === "POST")).toHaveLength(
    0,
  );
});

test("reports a too large linked image without saving the variant", async () => {
  const tooLarge = new Blob([new ArrayBuffer(5 * 1024 * 1024 + 1)]);
  const requests = stubPageWithImage(
    catalogFixtures,
    () => new Response(tooLarge, { headers: { "Content-Type": "image/png" } }),
  );
  const screen = await renderPage("/materials/material/11");

  await screen.getByRole("button", { name: "Добавить вариант" }).click();
  await screen.getByLabelText("Название").fill("Болт без фото");
  await screen.getByRole("combobox", { name: "Единица" }).click();
  await screen.getByRole("option", { name: "штука" }).click();
  await fillLink(screen, imageUrl);
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(screen.getByText("Изображение больше 5 МБ."))
    .toBeInTheDocument();
  expect(requests.filter((request) => request.method === "POST")).toHaveLength(
    0,
  );
});

test("replaces the photo from a link when the variant is saved", async () => {
  const variant = catalogFixtures.variants[0];
  if (!variant) throw new Error("Missing variant fixture");
  const requests = stubPageWithImage({
    ...catalogFixtures,
    variants: [{ ...variant, has_photo: true }],
  });
  const screen = await renderPage("/materials/variant/100");

  await screen.getByRole("button", { name: "Редактировать" }).click();
  await fillLink(screen, imageUrl);
  await screen.getByRole("button", { name: "Сохранить" }).click();

  const patchIndex = requests.findIndex(
    (request) =>
      request.method === "PATCH" &&
      request.path === "/api/material-variant/100",
  );
  expect(patchIndex).toBeGreaterThanOrEqual(0);
  expect(
    putBlobOf(putsTo(requests, "/api/material-variant/photo/100")),
  ).toBeInstanceOf(Blob);
  expect(
    requests.findIndex((request) => request.method === "PUT"),
  ).toBeGreaterThan(patchIndex);
});

test("reports a bad photo link and keeps the existing photo on edit", async () => {
  const variant = catalogFixtures.variants[0];
  if (!variant) throw new Error("Missing variant fixture");
  const requests = stubPageApi({
    ...catalogFixtures,
    variants: [{ ...variant, has_photo: true }],
  });
  const screen = await renderPage("/materials/variant/100");

  await screen.getByRole("button", { name: "Редактировать" }).click();
  await fillLink(screen, "не ссылка");
  await screen.getByRole("button", { name: "Сохранить" }).click();

  await expect
    .element(screen.getByText("Введите корректную ссылку на изображение."))
    .toBeInTheDocument();
  expect(
    requests.filter(
      (request) => request.method === "PATCH" || request.method === "PUT",
    ),
  ).toHaveLength(0);
  await expect
    .element(screen.getByAltText("Фото варианта"))
    .toBeInTheDocument();
});

test("uploads the linked image when it is the last photo source", async () => {
  const requests = stubPageWithImage(catalogFixtures);
  const screen = await renderPage("/materials/variant/100");

  await screen.getByRole("button", { name: "Редактировать" }).click();
  await userEvent.upload(
    screen.getByLabelText("Фото"),
    new File(["image"], "photo.png", { type: "image/png" }),
  );
  await fillLink(screen, imageUrl);
  await expect.element(screen.getByLabelText("Фото")).toHaveValue("");

  await screen.getByRole("button", { name: "Сохранить" }).click();

  expect(
    putBlobOf(putsTo(requests, "/api/material-variant/photo/100")).size,
  ).toBe(imageBytes.length);
});

test("uploads the picked file when it is the last photo source", async () => {
  const requests = stubPageWithImage(catalogFixtures);
  const screen = await renderPage("/materials/variant/100");

  await screen.getByRole("button", { name: "Редактировать" }).click();
  await fillLink(screen, imageUrl);
  await userEvent.upload(
    screen.getByLabelText("Фото"),
    new File(["image"], "photo.png", { type: "image/png" }),
  );
  await expect
    .element(screen.getByRole("textbox", { name: "Ссылка на изображение" }))
    .toHaveValue("");

  await screen.getByRole("button", { name: "Сохранить" }).click();

  expect(
    putBlobOf(putsTo(requests, "/api/material-variant/photo/100")).size,
  ).toBe("image".length);
});

test("applies a linked photo when a hidden variant is saved", async () => {
  const requests = stubPageWithImage(catalogFixtures);
  const screen = await renderPage("/materials/variant/102");

  await screen.getByRole("button", { name: "Переименовать" }).click();
  await fillLink(screen, imageUrl);
  await screen.getByRole("button", { name: "Сохранить" }).click();

  const patchIndex = requests.findIndex(
    (request) =>
      request.method === "PATCH" &&
      request.path === "/api/material-variant/102",
  );
  expect(patchIndex).toBeGreaterThanOrEqual(0);
  expect(
    putBlobOf(putsTo(requests, "/api/material-variant/photo/102")),
  ).toBeInstanceOf(Blob);
  expect(
    requests.findIndex((request) => request.method === "PUT"),
  ).toBeGreaterThan(patchIndex);
});
