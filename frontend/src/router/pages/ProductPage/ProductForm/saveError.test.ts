import { expect, test } from "vitest";

import { ApiError } from "@/api/api-error";
import { ErrorMessages } from "@/constants/Errors";

import { productSaveErrorMessage } from "./saveError";

test("explains that an archived product holds the name", () => {
  const error = new ApiError(
    "Скрыто, восстановите, чтобы продолжить.",
    409,
    ErrorMessages.NAME_RESERVED_BY_HIDDEN,
  );

  expect(productSaveErrorMessage(error)).toBe(
    "Имя занято архивным изделием. Восстановите его или выберите другое имя.",
  );
});

test("keeps another server message", () => {
  expect(
    productSaveErrorMessage(new ApiError("Такое имя уже занято.", 409)),
  ).toBe("Такое имя уже занято.");
});

test("falls back for an unknown error", () => {
  expect(productSaveErrorMessage(new Error("boom"))).toBe(
    "Не удалось сохранить",
  );
});
