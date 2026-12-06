import { useWatch } from "react-hook-form";
import type { Control, FieldPath, FieldValues } from "react-hook-form";

import { squareMetersFrom } from "@/lib/squareMeters";
import { FormInputField } from "@ui/InputField";

import SquareMeterQuantity from "./SquareMeterQuantity";

interface Props<
  TFieldValues extends FieldValues,
  TLength extends FieldPath<TFieldValues>,
  TWidth extends FieldPath<TFieldValues>,
  TContext,
  TTransformedValues,
> {
  control: Control<TFieldValues, TContext, TTransformedValues>;
  lengthName: TLength;
  widthName: TWidth;
  savedQuantity?: string;
}

function FormSquareMeterQuantity<
  TFieldValues extends FieldValues,
  TLength extends FieldPath<TFieldValues>,
  TWidth extends FieldPath<TFieldValues>,
  TContext = unknown,
  TTransformedValues = TFieldValues,
>(props: Props<TFieldValues, TLength, TWidth, TContext, TTransformedValues>) {
  const length = useWatch({ control: props.control, name: props.lengthName });
  const width = useWatch({ control: props.control, name: props.widthName });

  return (
    <SquareMeterQuantity
      area={squareMetersFrom(length, width)}
      savedQuantity={props.savedQuantity}
      lengthField={
        <FormInputField
          control={props.control}
          name={props.lengthName}
          label="Длина"
          type="number"
          inputMode="decimal"
          min="0.001"
          step="0.001"
          unit="м"
        />
      }
      widthField={
        <FormInputField
          control={props.control}
          name={props.widthName}
          label="Ширина"
          type="number"
          inputMode="decimal"
          min="0.001"
          step="0.001"
          unit="м"
        />
      }
    />
  );
}

export default SquareMeterQuantity;
export { FormSquareMeterQuantity };
export type { Props };
