import { useWatch } from "react-hook-form";
import type { Control, FieldPath, FieldValues } from "react-hook-form";

import { priceCalculation } from "@/features/Supply/supplyFormRules";
import { PRICE_MODE_OPTIONS } from "@/features/Supply/supplyPriceMode";
import { UnitShortLabels, type Unit } from "@/features/units";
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

function activeField(mode: string, names: Names, unit: "" | Unit) {
  if (mode === "per_unit") {
    return {
      name: names.pricePerUnit,
      label: `Цена за единицу${unit ? `, ${UnitShortLabels[unit]}` : ""}`,
    };
  }

  return { name: names.price, label: "Цена закупки, всего" };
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

  const calculation = priceCalculation(
    priceMode,
    { price, pricePerUnit, quantity: props.quantity },
    props.unit || undefined,
  );
  const field = activeField(priceMode, props.names, props.unit);

  return (
    <FieldGroup className="gap-5">
      <FormInputField
        control={props.control}
        name={field.name as FieldPath<TFieldValues>}
        label={field.label}
        type="text"
        inputMode="decimal"
        inputClassName="tabular-nums"
        unit="₽"
      />

      <FieldGroup className="gap-4">
        <FormRadioGroup
          control={props.control}
          name={props.names.priceMode as FieldPath<TFieldValues>}
          label="Способ ввода цены"
          options={PRICE_MODE_OPTIONS}
          onValueChange={props.onModeChange}
        />

        {calculation ? <Calculations {...calculation} /> : null}
      </FieldGroup>
    </FieldGroup>
  );
}
