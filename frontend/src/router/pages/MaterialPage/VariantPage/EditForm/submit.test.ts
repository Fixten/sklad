import { describe, expect, it } from "vitest";

import { ApiError } from "@/api/api-error";
import type { VariantModel } from "@/features/Variant/Variant.model";

import type { VariantEditDraft } from "./schema";
import { variantPatchDto, variantPhotoRetry } from "./submit";

const draftOf = (draft: Partial<VariantEditDraft>): VariantEditDraft => ({
  name: "Доска 100x25",
  unit: "pieces",
  material_id: 11,
  photo: undefined,
  ...draft,
});

const entityOf = (entity: Partial<VariantModel>): VariantModel => ({
  id: 100,
  name: "Доска 100x20",
  unit: "meters",
  material_id: 10,
  created_at: "2026-01-01T00:00:00.000Z",
  has_photo: false,
  ...entity,
});

describe("variantPatchDto", () => {
  it("builds a name-only body for a hidden variant", () => {
    const entity = entityOf({ deleted_at: "2026-02-01T00:00:00.000Z" });

    expect(variantPatchDto(draftOf({}), entity, false)).toEqual({
      name: "Доска 100x25",
    });
  });

  it("omits the unit when it is locked", () => {
    const entity = entityOf({});

    expect(variantPatchDto(draftOf({}), entity, true)).toEqual({
      name: "Доска 100x25",
      material_id: 11,
    });
  });

  it("omits an unchanged material", () => {
    const entity = entityOf({ material_id: 11 });

    expect(variantPatchDto(draftOf({}), entity, false)).toEqual({
      name: "Доска 100x25",
      unit: "pieces",
    });
  });

  it("builds the full body when unit is open and material changed", () => {
    const entity = entityOf({});

    expect(variantPatchDto(draftOf({}), entity, false)).toEqual({
      name: "Доска 100x25",
      unit: "pieces",
      material_id: 11,
    });
  });
});

describe("variantPhotoRetry", () => {
  it("carries the api error message", () => {
    const retry = variantPhotoRetry(
      new Blob(["image"]),
      new ApiError("Неподдерживаемый тип изображения.", 415),
    );

    expect(retry.message).toBe("Неподдерживаемый тип изображения.");
    expect(retry.file).toBeInstanceOf(Blob);
  });

  it("falls back to generic copy for an unknown error", () => {
    const retry = variantPhotoRetry(new Blob(["image"]), new TypeError("x"));

    expect(retry.message).toBe("Не удалось загрузить фото");
  });
});
