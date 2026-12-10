import { expect, test } from "vitest";

import pathsRouter from "@/router/paths.router";

import productPaletteActions from "./productPaletteActions";

test("add product action targets the create page", () => {
  expect(productPaletteActions[0].label).toBe("Добавить изделие");
  expect(productPaletteActions[0].to).toBe(pathsRouter.productNew);
});

test("templates action targets the templates list", () => {
  expect(productPaletteActions[1].label).toBe("Шаблоны");
  expect(productPaletteActions[1].to).toBe(pathsRouter.productTemplates);
});

test("add template action targets the create template page", () => {
  expect(productPaletteActions[2].label).toBe("Добавить шаблон");
  expect(productPaletteActions[2].to).toBe(pathsRouter.productTemplateNew);
});
