import { useWatch } from "react-hook-form";
import type { Control, FieldPath, FieldValues } from "react-hook-form";

import {
  formatUnitCost,
  totalFromPerUnit,
  unitCostPreview,
} from "@/features/Supply/supplyFormRules";
import { PRICE_MODE_OPTIONS } from "@/features/Supply/supplyPriceMode";
import { UnitShortLabels, type Unit } from "@/features/units";
import { formatAmount } from "@/lib/amount";
import { FormInputField } from "@ui/InputField";
import { FieldGroup } from "@ui/InputFieldGroup";
import { FormRadioGroup } from "@ui/RadioGroup";

import Calculations from "../Calculations";

interface Names {
  price: string;
  pricePerUnit: string;
  priceMode: string;
}

interface Props<
  TFieldValues extends FieldValues,
  TContext,
  TTransformedValues,
> {
  control: Control<TFieldValues, TContext, TTransformedValues>;
  names: Names;
  unit: "" | Unit;
  quantity: string;
  onModeChange: (mode: string) => void;
}

export default function PriceFields<
  TFieldValues extends FieldValues,
  TContext = unknown,
  TTransformedValues = TFieldValues,
>(props: Props<TFieldValues, TContext, TTransformedValues>) {
  const price = useWatch({
    control: props.control,
    name: props.names.price as FieldPath<TFieldValues>,
  });
  const pricePerUnit = useWatch({
    control: props.control,
    name: props.names.pricePerUnit as FieldPath<TFieldValues>,
  });
  const priceMode = useWatch({
    control: props.control,
    name: props.names.priceMode as FieldPath<TFieldValues>,
  });

  const unitCost =
    props.unit !== ""
      ? unitCostPreview({ quantity: props.quantity, price }, props.unit)
      : undefined;
  const derivedTotal = totalFromPerUnit(
    { pricePerUnit, quantity: props.quantity },
    props.unit || undefined,
  );

  return (
    <FieldGroup className="gap-5">
      {priceMode === "per_unit" ? (
        <FormInputField
          control={props.control}
          name={props.names.pricePerUnit as FieldPath<TFieldValues>}
          label={`Цена за единицу${props.unit ? `, ${UnitShortLabels[props.unit]}` : ""}`}
          type="number"
          inputMode="decimal"
          min="0"
          step="any"
          unit="₽"
        />
      ) : (
        <FormInputField
          control={props.control}
          name={props.names.price as FieldPath<TFieldValues>}
          label="Цена закупки, всего"
          type="number"
          inputMode="decimal"
          min="0"
          step="any"
          unit="₽"
        />
      )}

      <FieldGroup className="gap-4">
        <FormRadioGroup
          control={props.control}
          name={props.names.priceMode as FieldPath<TFieldValues>}
          label="Способ ввода цены"
          options={PRICE_MODE_OPTIONS}
          onValueChange={props.onModeChange}
        />

        {priceMode === "per_unit" && derivedTotal ? (
          <Calculations
            label="Цена закупки, всего"
            value={`${formatAmount(derivedTotal.value)} ₽`}
            formula={derivedTotal.formula}
          />
        ) : null}

        {priceMode === "total" && props.unit !== "" && unitCost ? (
          <Calculations
            label="Цена за единицу"
            value={formatUnitCost(unitCost.value, props.unit)}
            formula={unitCost.formula}
          />
        ) : null}
      </FieldGroup>
    </FieldGroup>
  );
}
