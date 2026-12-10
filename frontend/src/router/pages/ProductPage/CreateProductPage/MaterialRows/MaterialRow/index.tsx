import { Controller, useFormContext } from "react-hook-form";

import type { MaterialModel } from "@/features/Material/Material.model";
import type { SupplyModel } from "@/features/Supply/Supply.model";
import { UnitShortLabels } from "@/features/units";
import type { VariantModel } from "@/features/Variant/Variant.model";
import { FormInputField } from "@ui/InputField";
import Typography from "@ui/Typography";

import type {
  ProductItemFormValues,
  SupplyAllocationRow,
} from "../../productItemForm";
import SupplyPicker from "../../SupplyPicker";

import CoverageNote from "./CoverageNote";

interface Props {
  index: number;
  row: ProductItemFormValues["materials"][number];
  variantMap: Map<number, VariantModel>;
  materialMap: Map<number, MaterialModel>;
  supplies: SupplyModel[];
  mode: ProductItemFormValues["mode"];
  allocation?: SupplyAllocationRow;
}

export default function MaterialRow(props: Props) {
  const { control } = useFormContext<ProductItemFormValues>();
  const variant = props.variantMap.get(Number(props.row.materialVariantId));
  const material = variant
    ? props.materialMap.get(variant.material_id)
    : undefined;
  const title =
    material && variant
      ? `${material.name} - ${variant.name}`
      : `Вариант #${props.row.materialVariantId}`;
  const unit = variant ? UnitShortLabels[variant.unit] : undefined;

  return (
    <section className="flex flex-col gap-3">
      <Typography variant="label">{title}</Typography>
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] sm:items-start">
        <FormInputField
          control={control}
          name={
            `materials.${String(props.index)}.actualQuantity` as `materials.${number}.actualQuantity`
          }
          label="Количество"
          type="number"
          inputMode="decimal"
          min="0"
          step={variant?.unit === "pieces" ? "1" : "0.001"}
          unit={unit}
        />
        {props.mode === "produce" ? (
          <Controller
            control={control}
            name={
              `materials.${String(props.index)}.supplyIds` as `materials.${number}.supplyIds`
            }
            render={({ field }) => (
              <div className="flex flex-col gap-2">
                <SupplyPicker
                  supplies={props.supplies.filter(
                    (supply) =>
                      supply.material_variant_id ===
                      Number(props.row.materialVariantId),
                  )}
                  selectedIds={field.value}
                  onChange={field.onChange}
                  takes={props.allocation?.takes}
                />
                <CoverageNote allocation={props.allocation} unit={unit} />
              </div>
            )}
          />
        ) : null}
      </div>
    </section>
  );
}
