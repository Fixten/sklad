import { useFormContext, useWatch } from "react-hook-form";

import useMaterial from "@/features/Material/useMaterial";
import useVariantData from "@/features/Variant/useVariant";
import { FormOptionPicker } from "@ui/OptionPicker";
import type { OptionPickerOption } from "@ui/OptionPicker/OptionPicker";

import { rowField } from "../../supplyForm";
import type { SupplyBatchFormValues } from "../../supplyForm";

import { writeOptions } from "./writeOptions";

interface Props {
  rowId: number;
}

export default function VariantPicker({ rowId }: Props) {
  const { getMap: materialsMap } = useMaterial();
  const { getActiveData, getMap } = useVariantData();
  const { control, setValue } = useFormContext<SupplyBatchFormValues>();
  const materialString = useWatch({
    control,
    name: rowField(rowId, "materialId"),
  });
  const material = Number(materialString);
  const materials = materialsMap();
  const variants = getActiveData();
  const variantsMap = getMap();

  const chosenMaterialId = material && materials.get(material)?.id;
  const options = variants.reduce<OptionPickerOption[]>((prev, cur) => {
    if (!chosenMaterialId || cur.material_id === chosenMaterialId) {
      return [
        ...prev,
        {
          value: String(cur.id),
          label: cur.name,
        },
      ];
    } else return prev;
  }, []);

  function onSelect(value: string) {
    const unit = variantsMap.get(Number(value))?.unit;
    if (unit) setValue(rowField(rowId, "unit"), unit, writeOptions);
  }

  return (
    <FormOptionPicker
      control={control}
      name={rowField(rowId, "variantId")}
      label="Вариант"
      options={options}
      onSelect={onSelect}
    />
  );
}
