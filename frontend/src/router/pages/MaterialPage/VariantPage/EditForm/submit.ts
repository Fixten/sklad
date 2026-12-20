import { ApiError } from "@/api/api-error";
import type {
  VariantModel,
  VariantPatchDTO,
  VariantPhotoRetry,
} from "@/features/Variant/Variant.model";

import type { VariantEditDraft } from "./schema";

export function variantPatchDto(
  draft: VariantEditDraft,
  entity: VariantModel,
  unitLocked: boolean,
): VariantPatchDTO {
  if (entity.deleted_at) return { name: draft.name };

  const unchangedMaterial = draft.material_id === entity.material_id;
  return {
    name: draft.name,
    ...(unitLocked ? {} : { unit: draft.unit }),
    ...(unchangedMaterial ? {} : { material_id: draft.material_id }),
  };
}

export function variantPhotoRetry(
  file: Blob,
  error: unknown,
): VariantPhotoRetry {
  const message =
    error instanceof ApiError ? error.message : "Не удалось загрузить фото";
  return { file, message };
}
