import { useEffect, useId, useRef } from "react";
import type { Ref } from "react";
import { Controller } from "react-hook-form";
import type { Control, FieldPath, FieldValues } from "react-hook-form";

import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@base/field";
import { Input } from "@base/input";
import { Button } from "@ui/Button";
import Typography from "@ui/Typography";

interface Props {
  label: string;
  value?: File | string | null;
  hasExisting?: boolean;
  onChange: (file: File | string | null | undefined) => void;
  onBlur?: () => void;
  error?: string;
  hint?: string;
  name?: string;
  ref?: Ref<HTMLInputElement>;
}

export default function PhotoField(props: Props) {
  const generatedId = useId();
  const id = props.name ?? generatedId;
  const linkId = `${id}-link`;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const inputRef = useRef<HTMLInputElement | null>(null);
  const invalid = Boolean(props.error);
  const file = props.value instanceof File ? props.value : undefined;
  const link = typeof props.value === "string" ? props.value : "";
  const hasMessage = Boolean(file) || Boolean(props.hint) || invalid;
  let describedBy: string | undefined;
  if (invalid) {
    describedBy = errorId;
  } else if (props.hint) {
    describedBy = hintId;
  }

  useEffect(() => {
    if (typeof props.value !== "string") return;
    if (inputRef.current) inputRef.current.value = "";
  }, [props.value]);

  function assignRef(node: HTMLInputElement | null) {
    inputRef.current = node;
    if (typeof props.ref === "function") props.ref(node);
    else if (props.ref) props.ref.current = node;
  }

  return (
    <>
      <Field data-invalid={invalid ? true : undefined}>
        <FieldLabel htmlFor={id}>{props.label}</FieldLabel>
        <Input
          ref={assignRef}
          id={id}
          name={props.name}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="file:mr-4 file:cursor-pointer"
          aria-invalid={invalid ? true : undefined}
          aria-describedby={describedBy}
          onBlur={props.onBlur}
          onChange={(event) => props.onChange(event.target.files?.[0])}
        />
        <Input
          id={linkId}
          type="text"
          inputMode="url"
          placeholder="https://…"
          aria-label="Ссылка на изображение"
          value={link}
          aria-invalid={invalid ? true : undefined}
          aria-describedby={describedBy}
          onBlur={props.onBlur}
          onChange={(event) => {
            if (inputRef.current) inputRef.current.value = "";
            props.onChange(
              event.target.value === "" ? undefined : event.target.value,
            );
          }}
        />
        {hasMessage ? (
          <FieldContent className="gap-1">
            {file ? (
              <Typography variant="caption">{file.name}</Typography>
            ) : null}
            {!invalid && props.hint ? (
              <FieldDescription id={hintId}>{props.hint}</FieldDescription>
            ) : null}
            {invalid ? (
              <FieldError id={errorId}>{props.error}</FieldError>
            ) : null}
          </FieldContent>
        ) : null}
      </Field>
      {props.value || props.hasExisting ? (
        <Button
          type="button"
          variant="outline"
          className="w-fit self-start"
          onClick={() => {
            if (inputRef.current) inputRef.current.value = "";
            props.onChange(null);
          }}
        >
          Удалить фото
        </Button>
      ) : null}
    </>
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
>(
  props: FormPhotoFieldProps<TFieldValues, TName, TContext, TTransformedValues>,
) {
  const { control, name, ...fieldProps } = props;
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <PhotoField
          {...fieldProps}
          name={field.name}
          ref={field.ref}
          value={field.value}
          onChange={field.onChange}
          onBlur={field.onBlur}
          error={fieldState.error?.message}
        />
      )}
    />
  );
}

export { resolvePhotoValue } from "./photoSource";
