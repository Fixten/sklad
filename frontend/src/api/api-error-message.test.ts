import { describe, expect, it } from "vitest";

import { userMessage } from "./api-error-message";

describe("userMessage", () => {
  it.each([
    [
      "Invalid product item creation mode",
      "Некорректный способ создания экземпляра.",
    ],
    [
      "Material rows must match the template materials",
      "Материалы экземпляра не соответствуют изделию.",
    ],
    [
      "Batch count must be between 1 and 100",
      "Количество экземпляров в партии должно быть от 1 до 100.",
    ],
    ["Selected supply is not available", "Выбранная поставка недоступна."],
    [
      "Supply is selected more than once in a material row",
      "Поставка выбрана несколько раз в одной строке.",
    ],
    ["Quantity cannot be negative", "Количество не может быть отрицательным."],
    [
      "Cost-driving fields cannot be changed while the item is sold",
      "Нельзя изменять себестоимость проданного экземпляра.",
    ],
    ["Item was not found", "Запись не найдена."],
    ["Item to delete was not found", "Запись не найдена."],
  ])("maps %s to Russian copy", (message, expected) => {
    expect(userMessage(message)).toBe(expected);
  });

  it("passes an unmapped message through unchanged", () => {
    expect(userMessage("An unmapped backend error")).toBe(
      "An unmapped backend error",
    );
  });
});
