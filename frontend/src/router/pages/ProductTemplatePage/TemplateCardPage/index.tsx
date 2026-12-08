import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate, useParams } from "react-router";

import useMaterialData from "@/features/Material/useMaterial";
import type { ProductTemplateModel } from "@/features/ProductTemplate/ProductTemplate.model";
import useProductTemplateData, {
  productTemplateQueryKey,
  useProductTemplateMutations,
} from "@/features/ProductTemplate/useProductTemplate";
import { UnitShortLabels } from "@/features/units";
import useVariantData from "@/features/Variant/useVariant";
import PageLayout from "@/layout/PageLayout";
import pathsRouter from "@/router/paths.router";
import { EditActionButton } from "@ui/ActionButtons";
import EntityActions from "@ui/EntityActions";
import { toastError, toastSuccess } from "@ui/Toast";
import Typography from "@ui/Typography";

import TemplateForm from "../TemplateForm";

import DuplicateActionButton from "./DuplicateActionButton";
import Field from "./Field";

export default function TemplateCardPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const templates = useProductTemplateData();
  const materials = useMaterialData();
  const variants = useVariantData();
  const { removeMutation, restoreMutation } = useProductTemplateMutations();
  const [editingId, setEditingId] = useState<number>();

  const isLoading =
    templates.query.isLoading ||
    materials.query.isLoading ||
    variants.query.isLoading;

  if (isLoading) {
    return <PageLayout title="" />;
  }

  const template = templates.getMap().get(Number(id));
  if (!template) {
    return <PageLayout title="Запись не найдена" />;
  }

  const materialMap = materials.getMap();
  const variantMap = variants.getMap();
  const hours = (value?: number | null) =>
    value == null ? "не указано" : String(value);
  const editing = editingId === template.id;
  const hidden = Boolean(template.deleted_at);

  const duplicate = (source: ProductTemplateModel) => {
    void navigate(pathsRouter.productTemplateNew, {
      state: { duplicateFrom: source },
    });
  };

  const handleDelete = async () => {
    try {
      await removeMutation.mutateAsync(template.id);
      const result = await templates.query.refetch();
      if (result.isError || !result.data) {
        await queryClient.invalidateQueries({
          queryKey: productTemplateQueryKey,
        });
      }
      toastSuccess("Удалено");
      void navigate(pathsRouter.productTemplates);
    } catch {
      toastError("Не удалось удалить шаблон");
    }
  };

  const handleRestore = () => {
    restoreMutation.mutate(template.id, {
      onSuccess: () => toastSuccess("Восстановлено"),
      onError: () => toastError("Не удалось восстановить шаблон"),
    });
  };

  if (editing) {
    return (
      <PageLayout title={template.name} hidden={hidden}>
        <TemplateForm
          template={template}
          onDone={() => setEditingId(undefined)}
        />
      </PageLayout>
    );
  }

  return (
    <PageLayout
      title={template.name}
      hidden={hidden}
      actions={
        <div className="flex flex-wrap gap-2" data-testid="page-actions">
          <EditActionButton
            deleted={hidden}
            onClick={() => setEditingId(template.id)}
          />
          {hidden ? null : (
            <DuplicateActionButton onClick={() => duplicate(template)} />
          )}
          <EntityActions
            isHidden={hidden}
            onDelete={handleDelete}
            onRestore={handleRestore}
            deleteBusy={removeMutation.isPending}
            restoreBusy={restoreMutation.isPending}
            deleteCaption="Если шаблон используется изделиями, он будет скрыт, а не удалён."
          />
        </div>
      }
    >
      <Field label="Описание" value={template.description} />
      <Field label="Инструкция" value={template.production_instructions} />
      <Field label="Рисунок" value={template.drawing_description} />
      <Field
        label="Ожидаемые часы производства"
        value={hours(template.expected_production_work_hours)}
      />
      <Field
        label="Часы разработки"
        value={hours(template.development_work_hours)}
      />
      <Typography variant="caption" className="text-muted-foreground">
        Часы разработки информационные и не включаются в стоимость изделия.
      </Typography>

      <div className="flex flex-col gap-2">
        <Typography variant="caption" className="text-muted-foreground">
          Материалы
        </Typography>
        {template.materials.length === 0 ? (
          <Typography className="text-muted-foreground">
            Материалы не добавлены
          </Typography>
        ) : (
          template.materials.map((row, index) => {
            const variant = variantMap.get(row.material_variant_id);
            const material = variant
              ? materialMap.get(variant.material_id)
              : undefined;
            let name = `Вариант #${String(row.material_variant_id)}`;
            if (variant) {
              if (material) {
                name = `${material.name} - ${variant.name}`;
              } else {
                name = variant.name;
              }
            }
            const unit = variant ? UnitShortLabels[variant.unit] : "";

            return (
              <div
                key={`${String(row.material_variant_id)}-${String(index)}`}
                className="flex items-baseline justify-between gap-4"
              >
                <Typography>
                  {name}
                  {variant?.deleted_at ? " (Скрыто)" : ""}
                </Typography>
                <Typography variant="data">
                  {row.quantity}
                  {unit ? ` ${unit}` : ""}
                </Typography>
              </div>
            );
          })
        )}
      </div>
    </PageLayout>
  );
}
