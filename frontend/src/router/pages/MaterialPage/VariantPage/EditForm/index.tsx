import { useQuery } from "@tanstack/react-query";
import { generatePath, useNavigate } from "react-router";

import { ApiError } from "@/api/api-error";
import useMaterialData from "@/features/Material/useMaterial";
import { UnitOptions } from "@/features/units";
import {
  PHOTO_LINK_MESSAGE,
  resolvePhotoSource,
} from "@/features/Variant/photoSource";
import {
  useVariantMutations,
  useVariantPhotoMutations,
} from "@/features/Variant/useVariant";
import VariantApi from "@/features/Variant/Variant.api";
import type {
  VariantModel,
  VariantPhotoRetry,
} from "@/features/Variant/Variant.model";
import pathsRouter from "@/router/paths.router";
import { Button } from "@ui/Button";
import { Form, useZodForm } from "@ui/Form";
import InlineError from "@ui/InlineError";
import { FormInputField } from "@ui/InputField";
import { FieldGroup } from "@ui/InputFieldGroup";
import { FormPhotoField } from "@ui/PhotoField";
import { FormSelectField } from "@ui/SelectField";
import Typography from "@ui/Typography";
import VariantPhoto from "@ui/VariantPhoto";

import type { VariantEditDraft } from "./schema";
import { variantEditSchema } from "./schema";

const api = new VariantApi();

interface Props {
  entity?: VariantModel;
  defaultMaterialId?: number;
  onDone: () => void;
}

export default function VariantEditForm(props: Props) {
  const navigate = useNavigate();
  const materials = useMaterialData();
  const { addMutation, updateMutation } = useVariantMutations();
  const photoMutations = useVariantPhotoMutations();
  const entity = props.entity;
  const available = materials.getMap();
  const initialMaterialId = entity?.material_id ?? props.defaultMaterialId;
  const currentMaterial =
    initialMaterialId === undefined
      ? undefined
      : available.get(initialMaterialId);
  const form = useZodForm({
    schema: variantEditSchema,
    defaultValues: {
      name: entity?.name ?? "",
      unit: entity?.unit ?? "meters",
      materialId: currentMaterial ? String(currentMaterial.id) : "",
      photo: undefined,
    },
  });
  const hidden = Boolean(entity?.deleted_at);
  const entityId = entity?.id;
  const detail = useQuery({
    queryKey: ["material-variant", entityId],
    queryFn: () => {
      if (entityId === undefined) throw new Error("Missing entity");
      return api.get(entityId);
    },
    enabled: entityId !== undefined,
    retry: false,
  });
  const unitUnverified =
    Boolean(entity) && (detail.isPending || detail.isError);
  const unitLocked =
    Boolean(entity) && (unitUnverified || Boolean(detail.data?.unit_locked));
  let unitHint: string | undefined;
  if (unitUnverified) {
    unitHint = "Не удалось проверить единицу";
  } else if (unitLocked) {
    unitHint = "Единицу нельзя изменить";
  }

  const selectableMaterials = entity
    ? materials.getAllData()
    : materials.getActiveData();
  const options = selectableMaterials.map((material) => ({
    value: String(material.id),
    label: material.deleted_at ? `${material.name} (скрыт)` : material.name,
  }));

  async function onSubmit(draft: VariantEditDraft) {
    form.rootError.clear();

    let photo: Blob | undefined;
    if (typeof draft.photo === "string") {
      try {
        photo = await resolvePhotoSource(draft.photo);
      } catch (error) {
        form.setError("photo", {
          message: error instanceof Error ? error.message : PHOTO_LINK_MESSAGE,
        });
        return;
      }
    } else if (draft.photo instanceof File) {
      photo = draft.photo;
    }

    try {
      if (entity) {
        const unchangedMaterial = draft.material_id === entity.material_id;
        const dto = hidden
          ? { name: draft.name }
          : {
              name: draft.name,
              ...(unitLocked ? {} : { unit: draft.unit }),
              ...(unchangedMaterial ? {} : { material_id: draft.material_id }),
            };
        await updateMutation.mutateAsync({ dto, id: entity.id });
        if (photo) {
          await photoMutations.setPhoto.mutateAsync({
            id: entity.id,
            file: photo,
          });
        } else if (draft.photo === null && entity.has_photo) {
          await photoMutations.removePhoto.mutateAsync(entity.id);
        }
        props.onDone();
      } else {
        const created = await addMutation.mutateAsync({
          name: draft.name,
          unit: draft.unit,
          material_id: draft.material_id,
        });
        const path = generatePath(pathsRouter.materialVariant, {
          id: String(created.id),
        });
        if (photo) {
          try {
            await photoMutations.setPhoto.mutateAsync({
              id: created.id,
              file: photo,
            });
          } catch (photoError) {
            const retry: VariantPhotoRetry = {
              file: photo,
              message:
                photoError instanceof ApiError
                  ? photoError.message
                  : "Не удалось загрузить фото",
            };
            void navigate(path, { state: { photoRetry: retry } });
            return;
          }
        }
        void navigate(path);
      }
    } catch (error) {
      form.rootError.set(
        error instanceof ApiError ? error.message : "Не удалось сохранить",
      );
    }
  }

  return (
    <Form
      form={form}
      onSubmit={onSubmit}
      className="flex max-w-md flex-col gap-6"
    >
      <FieldGroup className="gap-6">
        <FormInputField control={form.control} name="name" label="Название" />
        {hidden ? null : (
          <>
            <FormSelectField
              control={form.control}
              name="unit"
              label="Единица"
              options={UnitOptions}
              disabled={unitLocked}
            />
            {unitHint ? (
              <Typography variant="caption">{unitHint}</Typography>
            ) : null}
            <FormSelectField
              control={form.control}
              name="materialId"
              label="Материал"
              options={options}
            />
          </>
        )}
        <FieldGroup className="gap-3">
          {entity?.has_photo ? (
            <VariantPhoto variantId={entity.id} hasPhoto />
          ) : null}
          <FormPhotoField
            control={form.control}
            name="photo"
            label="Фото"
            hint="Файл или ссылка. JPEG, PNG или WebP, до 5 МБ"
            hasExisting={Boolean(entity?.has_photo)}
          />
        </FieldGroup>
      </FieldGroup>
      <InlineError message={form.rootError.message} />
      <div className="flex gap-4">
        <Button
          type="submit"
          pending={form.formState.isSubmitting}
          pendingLabel="Сохраняем"
        >
          Сохранить
        </Button>
      </div>
    </Form>
  );
}
