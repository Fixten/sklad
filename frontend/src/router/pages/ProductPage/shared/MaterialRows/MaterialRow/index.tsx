import { Controller, useFormContext } from "react-hook-form";

import type { MaterialModel } from "@/features/Material/Material.model";
import type { SupplyModel } from "@/features/Supply/Supply.model";
import { UnitShortLabels } from "@/features/units";
import type { VariantModel } from "@/features/Variant/Variant.model";
import { FormInputField } from "@ui/InputField";
import { FormSquareMeterQuantity } from "@ui/SquareMeterQuantity";
import Typography from "@ui/Typography";

import type { SupplyAllocationRow } from "../../allocation";
import SupplyPicker from "../../SupplyPicker";
import type {
  UnitFormMode,
  UnitFormValues,
  UnitMaterialRowValues,
} from "../../unitFormValues";

import CoverageNote from "./CoverageNote";

interface Props {
  index: number;
  row: UnitMaterialRowValues;
  variantMap: Map<number, VariantModel>;
  materialMap: Map<number, MaterialModel>;
  supplies: SupplyModel[];
  mode: UnitFormMode;
  count: number;
  allocation?: SupplyAllocationRow;
}

export default function MaterialRow(props: Props) {
  const { control } = useFormContext<UnitFormValues>();
  const variant = props.variantMap.get(Number(props.row.materialVariantId));
  const material = variant
    ? props.materialMap.get(variant.material_id)
    : undefined;
  const baseTitle =
    material && variant
      ? `${material.name} - ${variant.name}`
      : `Вариант #${props.row.materialVariantId}`;
  const title = variant?.deleted_at ? `${baseTitle} (Скрыто)` : baseTitle;
  const unit = variant ? UnitShortLabels[variant.unit] : undefined;
  const isSquareMeters = variant?.unit === "square_meters";

  function layoutClass() {
    if (isSquareMeters || props.mode !== "produce")
      return "flex flex-col gap-4";
    return "grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] sm:items-start";
  }

  return (
    <section className="flex flex-col gap-3">
      <Typography variant="label">{title}</Typography>
      <div className={layoutClass()}>
        {isSquareMeters ? (
          <FormSquareMeterQuantity
            control={control}
            lengthName={
              `materials.${String(props.index)}.length` as `materials.${number}.length`
            }
            widthName={
              `materials.${String(props.index)}.width` as `materials.${number}.width`
            }
            savedQuantity={props.row.actualQuantity}
          />
        ) : (
          <FormInputField
            control={control}
            name={
              `materials.${String(props.index)}.actualQuantity` as `materials.${number}.actualQuantity`
            }
            label={
              props.mode === "produce"
                ? "Количество на экземпляр"
                : "Всего использовано"
            }
            type="text"
            inputMode="decimal"
            unit={unit}
          />
        )}
        {props.mode === "produce" ? (
          <Controller
            control={control}
            name={
              `materials.${String(props.index)}.supplyIds` as `materials.${number}.supplyIds`
            }
            render={({ field, fieldState }) => (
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
                  error={fieldState.error?.message}
                />
                <CoverageNote
                  allocation={props.allocation}
                  unit={unit}
                  count={props.count}
                />
              </div>
            )}
          />
        ) : null}
      </div>
    </section>
  );
}
