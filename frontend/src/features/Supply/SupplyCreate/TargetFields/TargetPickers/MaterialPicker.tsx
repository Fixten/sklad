import { useFormContext, useWatch } from "react-hook-form";

import useMaterial from "@/features/Material/useMaterial";
import useMaterialType from "@/features/MaterialType/useMaterialType";
import { FormOptionPicker } from "@ui/OptionPicker";
import type { OptionPickerOption } from "@ui/OptionPicker/OptionPicker";

import { rowField } from "../../supplyForm";
import type { SupplyBatchFormValues } from "../../supplyForm";

import { writeOptions } from "./writeOptions";

interface Props {
  rowId: number;
}

export default function MaterialPicker({ rowId }: Props) {
  const { getAllData } = useMaterial();
  const { getMap: typesMap } = useMaterialType();
  const { control, setValue } = useFormContext<SupplyBatchFormValues>();
  const materials = getAllData();
  const types = typesMap();

  const typeString = useWatch({ control, name: rowField(rowId, "typeId") });
  const type = Number(typeString);
  const materialString = useWatch({
    control,
    name: rowField(rowId, "materialId"),
  });
  const material = Number(materialString);

  const chosenTypeId = type && types.get(type)?.id;
  const options = materials.reduce<OptionPickerOption[]>((prev, cur) => {
    if (
      typeof chosenTypeId === "undefined" ||
      cur.material_type_id === chosenTypeId
    ) {
      return [
        ...prev,
        {
          value: String(cur.id),
          label: cur.deleted_at ? `${cur.name} (скрыт)` : cur.name,
        },
      ];
    } else return prev;
  }, []);

  function onSelect(value: string) {
    if (Number(value) !== material) {
      setValue(rowField(rowId, "variantId"), "", writeOptions);
      setValue(rowField(rowId, "unit"), "", writeOptions);
    }
  }

  return (
    <FormOptionPicker
      control={control}
      name={rowField(rowId, "materialId")}
      label="Материал"
      options={options}
      onSelect={onSelect}
    />
  );
}
