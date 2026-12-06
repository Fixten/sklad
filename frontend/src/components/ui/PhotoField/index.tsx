import { useId, useRef } from "react";
import type { Ref } from "react";
import { Controller } from "react-hook-form";
import type { Control, FieldPath, FieldValues } from "react-hook-form";

import { Field, FieldDescription, FieldError, FieldLabel } from "@base/field";
import { Button } from "@ui/Button";
import Typography from "@ui/Typography";

interface Props {
  label: string;
  value?: File | null;
  onChange: (file: File | null | undefined) => void;
  onBlur?: () => void;
  error?: string;
  hint?: string;
  name?: string;
  ref?: Ref<HTMLInputElement>;
}

export default function PhotoField(props: Props) {
  const generatedId = useId();
  const id = props.name ?? generatedId;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const inputRef = useRef<HTMLInputElement | null>(null);
  const invalid = Boolean(props.error);
  let describedBy: string | undefined;
  if (invalid) {
    describedBy = errorId;
  } else if (props.hint) {
    describedBy = hintId;
  }

  function assignRef(node: HTMLInputElement | null) {
    inputRef.current = node;
    if (typeof props.ref === "function") props.ref(node);
    else if (props.ref) props.ref.current = node;
  }

  return (
    <Field data-invalid={invalid ? true : undefined}>
      <FieldLabel htmlFor={id}>{props.label}</FieldLabel>
      <input
        ref={assignRef}
        id={id}
        name={props.name}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        aria-invalid={invalid ? true : undefined}
        aria-describedby={describedBy}
        onBlur={props.onBlur}
        onChange={(event) => props.onChange(event.target.files?.[0])}
      />
      {props.value instanceof File ? (
        <Typography variant="caption">{props.value.name}</Typography>
      ) : null}
      {props.hint ? (
        <FieldDescription id={hintId}>{props.hint}</FieldDescription>
      ) : null}
      {invalid ? <FieldError id={errorId}>{props.error}</FieldError> : null}
      {props.value ? (
        <Button
          type="button"
          onClick={() => {
            if (inputRef.current) inputRef.current.value = "";
            props.onChange(null);
          }}
        >
          Удалить фото
        </Button>
      ) : null}
    </Field>
  );
}

type FormPhotoFieldProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
  TContext,
  TTransformedValues,
> = Omit<Props, "value" | "onChange" | "onBlur" | "error" | "name" | "ref"> & {
  control: Control<TFieldValues, TContext, TTransformedValues>;
  name: TName;
};

export function FormPhotoField<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
  TContext = unknown,
  TTransformedValues = TFieldValues,
>({
  control,
  name,
  ...props
}: FormPhotoFieldProps<TFieldValues, TName, TContext, TTransformedValues>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        let value: File | null | undefined;
        if (field.value === null) {
          value = null;
        } else {
          value = field.value;
        }

        return (
          <PhotoField
            {...props}
            name={field.name}
            ref={field.ref}
            value={value}
            onChange={(file) => {
              field.onChange(file);
            }}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
          />
        );
      }}
    />
  );
}
