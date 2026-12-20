import { expect, test, vi } from "vitest";
import { render } from "vitest-browser-react";

import PhotoField from "./index";

const asInput = (element: HTMLElement | SVGElement) => {
  if (!(element instanceof HTMLInputElement)) {
    throw new Error("the locator does not point at an input");
  }

  return element;
};

const describedText = (input: HTMLInputElement) => {
  const describedBy = input.getAttribute("aria-describedby");
  if (!describedBy) return [];

  return describedBy.split(" ").map((id) => {
    const target = document.getElementById(id);
    if (!target) throw new Error(`nothing describes "${id}"`);

    return target.textContent;
  });
};

test("trades the hint for the error when the field is invalid", async () => {
  const screen = await render(
    <PhotoField
      label="Фото"
      hint="Файл или ссылка. JPEG, PNG или WebP, до 5 МБ"
      error="Не удалось загрузить изображение по ссылке."
      onChange={vi.fn()}
    />,
  );

  const input = screen.getByRole("textbox");

  await expect.element(input).toHaveAttribute("aria-invalid", "true");
  expect(describedText(asInput(input.element()))).toEqual([
    "Не удалось загрузить изображение по ссылке.",
  ]);
  expect(
    screen.getByText("Файл или ссылка. JPEG, PNG или WebP, до 5 МБ").query(),
  ).toBeNull();
});
