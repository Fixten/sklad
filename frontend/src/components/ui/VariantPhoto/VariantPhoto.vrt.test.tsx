import { expect, test } from "vitest";
import { page } from "vitest/browser";

import RowDetailsFields from "@/features/Supply/SupplyCreate/DetailsFields/RowDetailsFields";
import { renderSupply } from "@/features/Supply/SupplyCreate/testHarness";
import { supplyPageRoutes } from "@/features/Supply/testFixtures";
import {
  catalogFixtures,
  pageRoutes,
  renderPage,
} from "@/router/pages/MaterialPage/testHarness";
import { stubRoutes } from "@/test/apiStub.vitest";

const viewport = () => page.elementLocator(document.body);

const photo = () =>
  new Response(
    `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><rect width="120" height="120" fill="#434D3B"/><rect x="12" y="34" width="96" height="22" fill="#9DAA92"/><rect x="12" y="64" width="96" height="22" fill="#9DAA92"/></svg>`,
    { headers: { "Content-Type": "image/svg+xml" } },
  );

const photoFixtures = {
  ...catalogFixtures,
  variants: catalogFixtures.variants.map((variant) => ({
    ...variant,
    has_photo: true,
  })),
};

const stubPhotoApi = () =>
  stubRoutes({
    ...pageRoutes(photoFixtures),
    "/api/material-variant/photo/{id}": { get: photo },
  });

test("renders variant cards with photos", async () => {
  stubPhotoApi();
  await renderPage("/materials/material/10");

  await expect.element(page.getByText("Доска 100x20")).toBeInTheDocument();
  await expect
    .element(page.getByAltText("Фото варианта").first())
    .toBeVisible();
  await expect(viewport()).toMatchScreenshot();
});

test("renders the variant page with a photo", async () => {
  stubPhotoApi();
  await renderPage("/materials/variant/100");

  await expect.element(page.getByAltText("Фото варианта")).toBeVisible();
  await expect(viewport()).toMatchScreenshot();
});

test("renders the variant edit form with a photo", async () => {
  stubPhotoApi();
  const screen = await renderPage("/materials/variant/100");

  await screen.getByRole("button", { name: "Редактировать" }).click();
  await expect.element(page.getByAltText("Фото варианта")).toBeVisible();
  await expect(viewport()).toMatchScreenshot();
});

test("renders the hidden variant edit form with a photo", async () => {
  stubPhotoApi();
  const screen = await renderPage("/materials/variant/102");

  await screen.getByRole("button", { name: "Переименовать" }).click();
  await expect.element(page.getByAltText("Фото варианта")).toBeVisible();
  await expect(viewport()).toMatchScreenshot();
});

test("renders a supply row with a photo", async () => {
  const screen = await renderSupply(<RowDetailsFields rowId={0} />, {
    rowDefaults: { variantId: "103" },
    routes: {
      ...supplyPageRoutes,
      "/api/material-variant/photo/{id}": { get: photo },
    },
  });

  await expect.element(screen.getByAltText("Фото варианта")).toBeVisible();
  await expect(viewport()).toMatchScreenshot();
});
