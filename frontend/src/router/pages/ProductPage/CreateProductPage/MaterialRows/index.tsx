import { Controller, useFormContext, useWatch } from "react-hook-form";

import type { MaterialModel } from "@/features/Material/Material.model";
import type { SupplyModel } from "@/features/Supply/Supply.model";
import { UnitShortLabels } from "@/features/units";
import type { VariantModel } from "@/features/Variant/Variant.model";
import { FormInputField } from "@ui/InputField";
import InputFieldGroup from "@ui/InputFieldGroup";
import Typography from "@ui/Typography";

import type { ProductItemFormValues } from "../productItemForm";
import SupplyPicker from "../SupplyPicker";

interface Props {
  variantMap: Map<number, VariantModel>;
  materialMap: Map<number, MaterialModel>;
  supplies: SupplyModel[];
  mode: ProductItemFormValues["mode"];
}

export default function MaterialRows(props: Props) {
  const { control } = useFormContext<ProductItemFormValues>();
  const rows = useWatch({ control, name: "materials" });

  return (
    <InputFieldGroup label="Материалы">
      {rows.length === 0 ? (
        <Typography variant="caption" className="text-muted-foreground">
          Выберите шаблон
        </Typography>
      ) : null}
      {rows.map((row, index) => {
        const variant = props.variantMap.get(Number(row.materialVariantId));
        const material = variant
          ? props.materialMap.get(variant.material_id)
          : undefined;
        const title =
          material && variant
            ? `${material.name} - ${variant.name}`
            : `Вариант #${row.materialVariantId}`;

        return (
          <section
            key={`${String(index)}-${row.materialVariantId}`}
            className="flex flex-col gap-3"
          >
            <Typography variant="label">{title}</Typography>
            <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] sm:items-start">
              <FormInputField
                control={control}
                name={
                  `materials.${String(index)}.actualQuantity` as `materials.${number}.actualQuantity`
                }
                label="Количество"
                type="number"
                inputMode="decimal"
                min="0"
                step={variant?.unit === "pieces" ? "1" : "0.001"}
                unit={variant ? UnitShortLabels[variant.unit] : undefined}
              />
              {props.mode === "produce" ? (
                <Controller
                  control={control}
                  name={
                    `materials.${String(index)}.supplyIds` as `materials.${number}.supplyIds`
                  }
                  render={({ field }) => (
                    <SupplyPicker
                      supplies={props.supplies.filter(
                        (supply) =>
                          supply.material_variant_id ===
                          Number(row.materialVariantId),
                      )}
                      selectedIds={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
              ) : null}
            </div>
          </section>
        );
      })}
    </InputFieldGroup>
  );
}
