import { useFormContext } from "react-hook-form";

import { UnitOptions } from "@/features/units";
import { FormSelectField } from "@ui/SelectField";

import { rowField } from "../../supplyForm";

interface Props {
  rowId?: number;
}

export default function UnitPicker({ rowId }: Props) {
  const { control } = useFormContext();

  return (
    <FormSelectField
      control={control}
      name={rowId === undefined ? "unit" : rowField(rowId, "unit")}
      label="Единица"
      options={UnitOptions}
      disabled
    />
  );
}
