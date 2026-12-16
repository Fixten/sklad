import { describe, expect, it } from "vitest";

import { ErrorMessages } from "@/constants/Errors";

import { ApiError, getServerError, retryApiError } from "./api-error";

describe("ApiError", () => {
  it("exposes message, name and status", () => {
    const error = new ApiError("boom", 500);
    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe("ApiError");
    expect(error.message).toBe("boom");
    expect(error.status).toBe(500);
  });
});

describe("getServerError", () => {
  it("snapshots the resulting error shape", () => {
    const { message, name, status } = getServerError(500, { message: "boom" });
    expect({ message, name, status }).toMatchInlineSnapshot(`
      {
        "message": "boom",
        "name": "ApiError",
        "status": 500,
      }
    `);
  });

  it("uses the server message when present", () => {
    const error = getServerError(409, { message: "already exists" });
    expect(error).toBeInstanceOf(ApiError);
    expect(error.message).toBe("already exists");
    expect(error.status).toBe(409);
  });

  it("maps a reserved-name conflict to user copy", () => {
    const error = getServerError(409, {
      message: ErrorMessages.NAME_RESERVED_BY_HIDDEN,
    });
    expect(error.message).toBe("Скрыто, восстановите, чтобы продолжить.");
    expect(error.serverMessage).toBe(ErrorMessages.NAME_RESERVED_BY_HIDDEN);
  });

  it("maps an active name conflict to user copy", () => {
    const error = getServerError(409, {
      message: ErrorMessages.NAME_ALREADY_EXISTS,
    });
    expect(error.message).toBe("Такое имя уже занято.");
  });

  it("maps a deleted-reference conflict to user copy", () => {
    const error = getServerError(409, {
      message: ErrorMessages.REFERENCED_ITEM_DELETED,
    });
    expect(error.message).toBe("Скрыто, восстановите, чтобы продолжить.");
  });

  it("maps photo upload failures to user copy", () => {
    expect(
      getServerError(415, {
        message: ErrorMessages.PHOTO_TYPE_NOT_SUPPORTED,
      }).message,
    ).toBe("Неподдерживаемый тип изображения.");
    expect(
      getServerError(413, { message: ErrorMessages.PHOTO_TOO_LARGE }).message,
    ).toBe("Изображение больше 5 МБ.");
  });

  it.each([
    ["null body", null],
    ["non-object body", "nope"],
    ["missing message", { detail: "x" }],
    ["non-string message", { message: 42 }],
  ])("falls back to FAILED_REQUEST for %s", (_label, body) => {
    const error = getServerError(400, body);
    expect(error.message).toBe(ErrorMessages.FAILED_REQUEST);
    expect(error.status).toBe(400);
  });
});

describe("retryApiError", () => {
  it.each([0, 408, 500, 503])(
    "retries status %i under the attempt limit",
    (status) => {
      expect(retryApiError(0, new ApiError("x", status))).toBe(true);
      expect(retryApiError(2, new ApiError("x", status))).toBe(true);
    },
  );

  it("stops retrying at the attempt limit", () => {
    expect(retryApiError(3, new ApiError("x", 500))).toBe(false);
  });

  it.each([400, 404, 409])(
    "never retries deterministic 4xx status %i",
    (status) => {
      expect(retryApiError(0, new ApiError("x", status))).toBe(false);
    },
  );
});
