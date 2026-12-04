import { useFormContext, useWatch } from "react-hook-form";

import useMaterialType from "@/features/MaterialType/useMaterialType";
import { FormOptionPicker } from "@ui/OptionPicker";
import type { OptionPickerOption } from "@ui/OptionPicker/OptionPicker";

import { rowField } from "../../supplyForm";
import type { SupplyBatchFormValues } from "../../supplyForm";

import { writeOptions } from "./writeOptions";

interface Props {
  rowId: number;
}

export default function TypePicker({ rowId }: Props) {
  const { getAllData } = useMaterialType();
  const { control, setValue } = useFormContext<SupplyBatchFormValues>();
  const typeString = useWatch({ control, name: rowField(rowId, "typeId") });
  const type = Number(typeString);
  const types = getAllData();

  const options: OptionPickerOption[] = types.map((item) => ({
    value: String(item.id),
    label: item.deleted_at ? `${item.name} (скрыт)` : item.name,
  }));

  function onSelect(id: string) {
    const numberId = Number(id);
    if (numberId !== type) {
      setValue(rowField(rowId, "materialId"), "", writeOptions);
      setValue(rowField(rowId, "variantId"), "", writeOptions);
      setValue(rowField(rowId, "unit"), "", writeOptions);
    }
  }

  return (
    <FormOptionPicker
      control={control}
      name={rowField(rowId, "typeId")}
      label="Тип"
      options={options}
      onSelect={onSelect}
    />
  );
}
