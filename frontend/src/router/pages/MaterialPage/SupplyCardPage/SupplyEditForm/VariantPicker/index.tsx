import { useFormContext } from "react-hook-form";

import type { SupplyFormValues } from "@/features/Supply/SupplyCreate/supplyForm";
import { writeOptions } from "@/features/Supply/SupplyCreate/TargetFields/TargetPickers/writeOptions";
import useVariantData from "@/features/Variant/useVariant";
import { FormOptionPicker } from "@ui/OptionPicker";
import type { OptionPickerOption } from "@ui/OptionPicker/OptionPicker";

export default function VariantPicker() {
  const { control, setValue } = useFormContext<SupplyFormValues>();
  const { getActiveData, getMap, query } = useVariantData();
  const variants = getActiveData();
  const options: OptionPickerOption[] = variants.map((variant) => ({
    value: String(variant.id),
    label: variant.name,
  }));

  function onSelect(value: string) {
    const unit = getMap().get(Number(value))?.unit;
    if (unit) setValue("unit", unit, writeOptions);
  }

  return (
    <FormOptionPicker
      control={control}
      name="variantId"
      label="Вариант"
      options={options}
      loading={query.isLoading}
      onSelect={onSelect}
    />
  );
}
