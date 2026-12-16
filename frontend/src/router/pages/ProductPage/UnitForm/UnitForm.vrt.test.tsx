import { expect, test } from "vitest";
import { page } from "vitest/browser";

import { initialValuesFor, renderCreatePage } from "./testHarness";

const viewport = () => page.elementLocator(document.body);

test("renders produce form with template defaults", async () => {
  await renderCreatePage({ initialValues: initialValuesFor("produce") });

  await expect.element(page.getByLabelText("Поставка")).toBeInTheDocument();
  await expect(viewport()).toMatchScreenshot();
});

test("renders batch form", async () => {
  await renderCreatePage({
    initialValues: initialValuesFor("produce", true),
  });

  await expect
    .element(page.getByLabelText("Количество изделий"))
    .toBeInTheDocument();
  await expect(viewport()).toMatchScreenshot();
});

test("renders record-existing form", async () => {
  await renderCreatePage({
    initialValues: initialValuesFor("record-existing"),
  });

  await expect
    .element(page.getByRole("radio", { name: "Записать существующее" }))
    .toBeInTheDocument();
  await expect(viewport()).toMatchScreenshot();
});
