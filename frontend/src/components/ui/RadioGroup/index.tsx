import { Controller } from "react-hook-form";
import type { Control, FieldPath, FieldValues } from "react-hook-form";

import { Field, FieldDescription, FieldTitle } from "@base/field";
import { RadioGroup, RadioGroupItem } from "@base/radio-group";

interface Option {
  value: string;
  label: string;
  description?: string;
}

interface Props {
  label: string;
  options: Option[];
  value: string;
  onValueChange?: (value: string) => void;
}

export default function RadioGroupField(props: Props) {
  return (
    <Field className="gap-2">
      <FieldTitle>{props.label}</FieldTitle>
      <RadioGroup
        value={props.value}
        onValueChange={props.onValueChange}
        className="flex flex-row flex-wrap gap-x-8 gap-y-2"
      >
        {props.options.map((option) => (
          <Field
            key={option.value}
            orientation="horizontal"
            className="w-auto cursor-pointer"
            onClick={() => props.onValueChange?.(option.value)}
          >
            <RadioGroupItem value={option.value} aria-label={option.label} />
            {option.description ? (
              <div className="flex flex-col gap-1">
                <FieldTitle>{option.label}</FieldTitle>
                <FieldDescription>{option.description}</FieldDescription>
              </div>
            ) : (
              <FieldTitle>{option.label}</FieldTitle>
            )}
          </Field>
        ))}
      </RadioGroup>
    </Field>
  );
}

interface FormProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
  TContext,
  TTransformedValues,
> {
  control: Control<TFieldValues, TContext, TTransformedValues>;
  name: TName;
  label: string;
  options: Option[];
  onValueChange?: (value: string) => void;
}

export function FormRadioGroup<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
  TContext = unknown,
  TTransformedValues = TFieldValues,
>(props: FormProps<TFieldValues, TName, TContext, TTransformedValues>) {
  return (
    <Controller
      control={props.control}
      name={props.name}
      render={({ field }) => (
        <RadioGroupField
          label={props.label}
          options={props.options}
          value={field.value}
          onValueChange={(value) => {
            field.onChange(value);
            props.onValueChange?.(value);
          }}
        />
      )}
    />
  );
}
