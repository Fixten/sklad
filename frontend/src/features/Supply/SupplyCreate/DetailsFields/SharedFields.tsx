import { useFormContext } from "react-hook-form";

import useSupplierData from "@/features/Supplier/useSupplier";
import { FormInputField } from "@ui/InputField";
import { FieldGroup } from "@ui/InputFieldGroup";
import { FormOptionPicker } from "@ui/OptionPicker";
import type { OptionPickerOption } from "@ui/OptionPicker/OptionPicker";

import type { SupplyBatchDraft, SupplyBatchFormValues } from "../supplyForm";

export default function SharedFields() {
  const { control } = useFormContext<
    SupplyBatchFormValues,
    unknown,
    SupplyBatchDraft
  >();
  const { getActiveData: getSuppliers, query } = useSupplierData();
  const suppliers = getSuppliers();

  const options: OptionPickerOption[] = suppliers.map((item) => ({
    value: String(item.id),
    label: item.name,
  }));

  return (
    <FieldGroup className="gap-6">
      <FormOptionPicker
        control={control}
        name="supplierId"
        label="Поставщик"
        options={options}
        loading={query.isLoading}
      />
      <FormInputField control={control} name="description" label="Описание" />
    </FieldGroup>
  );
}
