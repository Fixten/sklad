import { useState } from "react";
import { useNavigate, useParams } from "react-router";

import useMaterialData from "@/features/Material/useMaterial";
import type { ProductTemplateModel } from "@/features/ProductTemplate/ProductTemplate.model";
import useProductTemplateData from "@/features/ProductTemplate/useProductTemplate";
import { UnitShortLabels } from "@/features/units";
import useVariantData from "@/features/Variant/useVariant";
import PageLayout from "@/layout/PageLayout";
import { EditActionButton } from "@/router/pages/MaterialPage/ActionButtons";
import pathsRouter from "@/router/paths.router";
import { CopyIcon } from "@ui/Icon";
import IconButton from "@ui/IconButton";
import Typography from "@ui/Typography";

import TemplateForm from "../TemplateForm";

function Field(props: { label: string; value?: string | null }) {
  return (
    <div className="flex flex-col gap-1">
      <Typography variant="caption" className="text-muted-foreground">
        {props.label}
      </Typography>
      <Typography>{props.value ?? "не указано"}</Typography>
    </div>
  );
}

function DuplicateActionButton(props: { onClick: () => void }) {
  return (
    <IconButton
      aria-label="Дублировать"
      title="Дублировать"
      onClick={props.onClick}
    >
      <CopyIcon aria-hidden="true" />
    </IconButton>
  );
}

export default function TemplateCardPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const templates = useProductTemplateData();
  const materials = useMaterialData();
  const variants = useVariantData();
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
      back={{ to: pathsRouter.products, label: "Шаблоны изделий" }}
      actions={
        hidden ? undefined : (
          <div className="flex flex-wrap gap-2" data-testid="page-actions">
            <EditActionButton onClick={() => setEditingId(template.id)} />
            <DuplicateActionButton onClick={() => duplicate(template)} />
          </div>
        )
      }
    >
      <Field label="Описание" value={template.description} />
      <Field
        label="Инструкция по производству"
        value={template.production_instructions}
      />
      <Field label="Описание чертежа" value={template.drawing_description} />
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
          <Typography>Материалы не добавлены</Typography>
        ) : (
          template.materials.map((row, index) => {
            const variant = variantMap.get(row.material_variant_id);
            const material = variant
              ? materialMap.get(variant.material_id)
              : undefined;
            const name = variant
              ? `${variant.name}${material ? ` (${material.name})` : ""}`
              : `Вариант #${String(row.material_variant_id)}`;
            const unit = variant ? UnitShortLabels[variant.unit] : "";

            return (
              <div
                key={`${String(row.material_variant_id)}-${String(index)}`}
                className="flex items-baseline justify-between gap-4"
              >
                <Typography>
                  {name}
                  {variant?.deleted_at ? " (скрыт)" : ""}
                </Typography>
                <Typography>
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
