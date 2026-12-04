import { useFormContext, useWatch } from "react-hook-form";

import { unitCostPreview } from "@/features/Supply/supplyFormRules";
import { UnitShortLabels } from "@/features/units";
import { FormInputField } from "@ui/InputField";
import { FieldGroup } from "@ui/InputFieldGroup";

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
  const price = useWatch({ control, name: rowField(rowId, "price") });
  const unit = useWatch({ control, name: rowField(rowId, "unit") });

  const unitCost =
    unit !== "" ? unitCostPreview({ quantity, price }, unit) : undefined;
  const quantityLimits =
    unit === "pieces"
      ? { min: "1", step: "1" }
      : { min: "0.001", step: "0.001" };

  return (
    <FieldGroup className="gap-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <FormInputField
          control={control}
          name={rowField(rowId, "quantity")}
          label="Количество"
          type="number"
          inputMode="decimal"
          min={quantityLimits.min}
          step={quantityLimits.step}
          unit={
            unit === "pieces" || unit === "meters"
              ? UnitShortLabels[unit]
              : undefined
          }
        />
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
