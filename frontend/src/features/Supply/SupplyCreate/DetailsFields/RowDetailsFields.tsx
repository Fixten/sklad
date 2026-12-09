import { useFormContext, useWatch } from "react-hook-form";

import type { PriceMode } from "@/features/Supply/supplyFormRules";
import { applyPriceMode } from "@/features/Supply/supplyPriceMode";
import { UnitShortLabels } from "@/features/units";
import useVariantData from "@/features/Variant/useVariant";
import { squareMetersFrom } from "@/lib/squareMeters";
import { FormInputField } from "@ui/InputField";
import { FieldGroup } from "@ui/InputFieldGroup";
import { FormSquareMeterQuantity } from "@ui/SquareMeterQuantity";
import VariantPhoto from "@ui/VariantPhoto";

import { rowField } from "../supplyForm";
import type { SupplyBatchDraft, SupplyBatchFormValues } from "../supplyForm";

import PriceFields from "./PriceFields";

interface Props {
  rowId: number;
}

export default function RowDetailsFields({ rowId }: Props) {
  const form = useFormContext<
    SupplyBatchFormValues,
    unknown,
    SupplyBatchDraft
  >();
  const { control } = form;
  const quantity = useWatch({ control, name: rowField(rowId, "quantity") });
  const length = useWatch({ control, name: rowField(rowId, "length") });
  const width = useWatch({ control, name: rowField(rowId, "width") });
  const unit = useWatch({ control, name: rowField(rowId, "unit") });
  const variantId = useWatch({ control, name: rowField(rowId, "variantId") });
  const variants = useVariantData();
  const variant = variants.getMap().get(Number(variantId));

  const area =
    unit === "square_meters" ? squareMetersFrom(length, width) : undefined;
  const effectiveQuantity = area === undefined ? quantity : String(area);
  const quantityLimits =
    unit === "pieces"
      ? { min: "1", step: "1" }
      : { min: "0.001", step: "0.001" };

  function handleModeChange(value: string) {
    const row = form.getValues().rows[rowId];
    if (!row) return;

    const write = { shouldDirty: true, shouldValidate: true };
    applyPriceMode(
      value as PriceMode,
      { ...row, quantity: effectiveQuantity },
      (field, fieldValue) => {
        form.setValue(
          rowField(rowId, field as "price") as "rows.0.price",
          fieldValue,
          write,
        );
      },
    );
  }

  return (
    <FieldGroup className="gap-6">
      <div className="flex items-start gap-4">
        {variant?.has_photo ? (
          <VariantPhoto
            variantId={variant.id}
            hasPhoto
            className="size-16 object-cover"
          />
        ) : null}
        <div className="grid flex-1 gap-5 sm:grid-cols-2">
          {unit === "square_meters" ? (
            <FormSquareMeterQuantity
              control={control}
              lengthName={rowField(rowId, "length")}
              widthName={rowField(rowId, "width")}
            />
          ) : (
            <FormInputField
              control={control}
              name={rowField(rowId, "quantity")}
              label="Количество"
              type="number"
              inputMode="decimal"
              min={quantityLimits.min}
              step={quantityLimits.step}
              unit={unit ? UnitShortLabels[unit] : undefined}
            />
          )}
          <PriceFields
            control={control}
            names={{
              price: rowField(rowId, "price"),
              pricePerUnit: rowField(rowId, "pricePerUnit"),
              priceMode: rowField(rowId, "priceMode"),
            }}
            unit={unit}
            quantity={effectiveQuantity}
            onModeChange={handleModeChange}
          />
        </div>
      </div>

      <FormInputField
        control={control}
        name={rowField(rowId, "url")}
        label="Ссылка"
        placeholder="https://…"
      />
    </FieldGroup>
  );
}
