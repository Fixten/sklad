import { FieldGroup } from "@ui/InputFieldGroup";

import MaterialPicker from "./MaterialPicker";
import TypePicker from "./TypePicker";
import UnitPicker from "./UnitPicker";
import VariantPicker from "./VariantPicker";

interface Props {
  rowId: number;
}

export default function TargetPickers({ rowId }: Props) {
  return (
    <FieldGroup className="grid gap-5 sm:grid-cols-2">
      <TypePicker rowId={rowId} />
      <MaterialPicker rowId={rowId} />
      <VariantPicker rowId={rowId} />
      <UnitPicker rowId={rowId} />
    </FieldGroup>
  );
}
