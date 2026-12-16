import type { MaterialModel } from "@/features/Material/Material.model";
import type { ProductTemplateModel } from "@/features/ProductTemplate/ProductTemplate.model";
import { UnitShortLabels } from "@/features/units";
import type { VariantModel } from "@/features/Variant/Variant.model";
import Typography from "@ui/Typography";

interface Props {
  materials: ProductTemplateModel["materials"];
  variantMap: Map<number, VariantModel>;
  materialMap: Map<number, MaterialModel>;
}

export default function RecipeSection(props: Props) {
  return (
    <section className="flex flex-col gap-2">
      <Typography variant="caption" className="text-muted-foreground">
        Материалы
      </Typography>
      {props.materials.length === 0 ? (
        <Typography className="text-muted-foreground">
          Материалы не добавлены
        </Typography>
      ) : (
        props.materials.map((row, index) => {
          const variant = props.variantMap.get(row.material_variant_id);
          const material = variant
            ? props.materialMap.get(variant.material_id)
            : undefined;
          const name =
            variant?.name ?? `Вариант #${String(row.material_variant_id)}`;
          const unit = variant ? UnitShortLabels[variant.unit] : "";

          return (
            <div
              key={`${String(row.material_variant_id)}-${String(index)}`}
              className="flex items-baseline justify-between gap-4"
            >
              <div className="flex flex-col">
                <Typography>
                  {name}
                  {variant?.deleted_at ? " (Скрыто)" : ""}
                </Typography>
                {material ? (
                  <Typography
                    variant="caption"
                    className="text-muted-foreground"
                  >
                    {material.name}
                  </Typography>
                ) : null}
              </div>
              <Typography variant="data">
                {row.quantity}
                {unit ? ` ${unit}` : ""}
              </Typography>
            </div>
          );
        })
      )}
    </section>
  );
}
