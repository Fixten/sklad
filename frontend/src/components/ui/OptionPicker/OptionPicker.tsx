import type { ComboboxRootChangeEventDetails } from "@base-ui/react";
import { forwardRef, useId, useState, type Ref } from "react";

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  useComboboxFilter,
} from "@base/combobox";
import { Field, FieldDescription, FieldError, FieldLabel } from "@base/field";
import { InputGroupAddon } from "@base/input-group";
import { Spinner } from "@ui/Spinner";

export interface OptionPickerOption {
  value: string;
  label: string;
  keywords?: string[];
  newItemLabel?: string;
}

export interface OptionPickerProps {
  label: string;
  listLabel?: string;
  value?: string;
  onSelect: (v: string) => void;
  options: OptionPickerOption[];
  name?: string;
  placeholder?: string;
  emptyLabel?: string;
  error?: string;
  loading?: boolean;
  canCreate?: boolean;
}

const getNewItemLabel = (label: string): string => `Создать ${label}`;

function getOptionsWithNewItem(options: OptionPickerOption[], query: string) {
  const trimmedQuery = query.trim();
  return trimmedQuery.length > 0
    ? [
        {
          value: trimmedQuery,
          label: getNewItemLabel(trimmedQuery),
          newItemLabel: trimmedQuery,
        },
        ...options,
      ]
    : options;
}

function getSelectedOption(options: OptionPickerOption[], value?: string) {
  if (typeof value === "undefined") return undefined;
  else return options.find((v) => v.value === value) ?? null;
}

function OptionPicker(props: OptionPickerProps, ref: Ref<HTMLInputElement>) {
  const fieldId = useId();
  const hintId = useId();
  const errorId = useId();
  const [query, setQuery] = useState("");
  const [inputKey, setInputKey] = useState(0);
  const filter = useComboboxFilter();

  const optionsWithNewItem = props.canCreate
    ? getOptionsWithNewItem(props.options, query)
    : props.options;
  const options = props.value && query === "" ? [] : optionsWithNewItem;
  const selectedOption = getSelectedOption(optionsWithNewItem, props.value);

  function onQuery(v: string, event: ComboboxRootChangeEventDetails) {
    if (event.reason === "input-change") {
      setQuery(v);
      props.onSelect("");
    } else if (event.reason === "input-clear") {
      setQuery("");
    }
  }

  function onBlur() {
    if (query !== "" && !props.value) {
      setQuery("");
      setInputKey((key) => key + 1);
    }
  }

  function onFilter(option: OptionPickerOption, query: string) {
    return (
      option.value === query ||
      [option.label, ...(option.keywords ?? [])].some((v) =>
        filter.contains(v, query),
      )
    );
  }

  const hint = selectedOption?.newItemLabel ? "Создать" : undefined;
  const describedBy =
    [hint ? hintId : undefined, props.error ? errorId : undefined]
      .filter(Boolean)
      .join(" ") || undefined;

  function onSelect(option: OptionPickerOption | null) {
    if (!option?.newItemLabel) {
      setQuery("");
    }
    props.onSelect(option?.value ?? "");
  }

  return (
    <Field>
      <FieldLabel htmlFor={fieldId}>{props.label}</FieldLabel>
      <Combobox
        key={inputKey}
        autoHighlight
        value={selectedOption}
        onValueChange={onSelect}
        onInputValueChange={onQuery}
        items={options}
        itemToStringLabel={(opt) => opt.newItemLabel ?? opt.label}
        name={props.name}
        filter={onFilter}
      >
        <ComboboxInput
          ref={ref}
          id={fieldId}
          placeholder={props.placeholder}
          aria-describedby={describedBy}
          aria-invalid={props.error ? true : undefined}
          onBlur={onBlur}
        >
          {props.loading && (
            <InputGroupAddon align="inline-end">
              <Spinner />
            </InputGroupAddon>
          )}
        </ComboboxInput>
        <ComboboxContent>
          <ComboboxList aria-label={props.listLabel}>
            {(option: OptionPickerOption) => (
              <ComboboxItem key={option.value} value={option}>
                {option.label}
              </ComboboxItem>
            )}
          </ComboboxList>
          <ComboboxEmpty>
            {props.loading ? <Spinner /> : (props.emptyLabel ?? "Ничего.")}
          </ComboboxEmpty>
        </ComboboxContent>
      </Combobox>
      {hint && <FieldDescription id={hintId}>{hint}</FieldDescription>}
      {props.error ? <FieldError id={errorId}>{props.error}</FieldError> : null}
    </Field>
  );
}

const OptionPickerWithRef = forwardRef(OptionPicker);

export default OptionPickerWithRef;
