import { useFormContext, useWatch } from "react-hook-form";

import { unitCostPreview } from "@/features/Supply/supplyFormRules";
import { UnitShortLabels } from "@/features/units";
import useVariantData from "@/features/Variant/useVariant";
import { squareMetersFrom } from "@/lib/squareMeters";
import { FormInputField } from "@ui/InputField";
import { FieldGroup } from "@ui/InputFieldGroup";
import { FormSquareMeterQuantity } from "@ui/SquareMeterQuantity";
import VariantPhoto from "@ui/VariantPhoto";

import { rowField } from "../supplyForm";
import type { SupplyBatchDraft, SupplyBatchFormValues } from "../supplyForm";

import Calculations from "./Calculations";

interface Props {
  rowId: number;
}

export default function RowDetailsFields({ rowId }: Props) {
  const { control } = useFormContext<
    SupplyBatchFormValues,
    unknown,
    SupplyBatchDraft
  >();
  const quantity = useWatch({ control, name: rowField(rowId, "quantity") });
  const length = useWatch({ control, name: rowField(rowId, "length") });
  const width = useWatch({ control, name: rowField(rowId, "width") });
  const price = useWatch({ control, name: rowField(rowId, "price") });
  const unit = useWatch({ control, name: rowField(rowId, "unit") });
  const variantId = useWatch({ control, name: rowField(rowId, "variantId") });
  const variants = useVariantData();
  const variant = variants.getMap().get(Number(variantId));

  const area =
    unit === "square_meters" ? squareMetersFrom(length, width) : undefined;
  const unitCost =
    unit !== ""
      ? unitCostPreview(
          { quantity: area === undefined ? quantity : String(area), price },
          unit,
        )
      : undefined;
  const quantityLimits =
    unit === "pieces"
      ? { min: "1", step: "1" }
      : { min: "0.001", step: "0.001" };

  return (
    <FieldGroup className="gap-6">
      {unit === "square_meters" ? (
        <FormSquareMeterQuantity
          control={control}
          lengthName={rowField(rowId, "length")}
          widthName={rowField(rowId, "width")}
        />
      ) : null}
      <div className="flex items-start gap-4">
        {variant?.has_photo ? (
          <VariantPhoto
            variantId={variant.id}
            hasPhoto
            className="size-16 object-cover"
          />
        ) : null}
        <div className="grid flex-1 gap-5 sm:grid-cols-2">
          {unit === "square_meters" ? null : (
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
          <FormInputField
            control={control}
            name={rowField(rowId, "price")}
            label="Цена закупки, всего"
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            unit="₽"
          />
        </div>
      </div>

      {unit !== "" && unitCost ? (
        <Calculations unit={unit} unitCost={unitCost} />
      ) : null}

      <FormInputField
        control={control}
        name={rowField(rowId, "url")}
        label="Ссылка"
        placeholder="https://…"
      />
    </FieldGroup>
  );
}
