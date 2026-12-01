import { useParams } from "react-router";

import useMaterialData from "@/features/Material/useMaterial";
import useProductTemplateData from "@/features/ProductTemplate/useProductTemplate";
import { UnitShortLabels } from "@/features/units";
import useVariantData from "@/features/Variant/useVariant";
import PageLayout from "@/layout/PageLayout";
import pathsRouter from "@/router/paths.router";
import Typography from "@ui/Typography";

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

export default function TemplateCardPage() {
  const { id } = useParams();
  const templates = useProductTemplateData();
  const materials = useMaterialData();
  const variants = useVariantData();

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

  return (
    <PageLayout
      title={template.name}
      back={{ to: pathsRouter.products, label: "Шаблоны изделий" }}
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
                <Typography>{name}</Typography>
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
