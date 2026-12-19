import { useFormContext, useWatch } from "react-hook-form";

import type { MaterialModel } from "@/features/Material/Material.model";
import type { SupplyModel } from "@/features/Supply/Supply.model";
import type { VariantModel } from "@/features/Variant/Variant.model";
import InputFieldGroup from "@ui/InputFieldGroup";
import Typography from "@ui/Typography";

import type { SupplyAllocationRow } from "../allocation";
import { unitCount, type UnitFormValues } from "../unitFormValues";

import MaterialRow from "./MaterialRow";

interface Props {
  variantMap: Map<number, VariantModel>;
  materialMap: Map<number, MaterialModel>;
  supplies: SupplyModel[];
  allocation?: SupplyAllocationRow[];
}

export default function MaterialRows(props: Props) {
  const { control } = useFormContext<UnitFormValues>();
  const rows = useWatch({ control, name: "materials" });
  const mode = useWatch({ control, name: "mode" });
  const count = unitCount(useWatch({ control, name: "count" }));

  return (
    <InputFieldGroup label="Материалы">
      {rows.length === 0 ? (
        <Typography variant="caption" className="text-muted-foreground">
          У изделия нет материалов
        </Typography>
      ) : null}
      {rows.map((row, index) => (
        <MaterialRow
          key={`${String(index)}-${row.materialVariantId}`}
          index={index}
          row={row}
          variantMap={props.variantMap}
          materialMap={props.materialMap}
          supplies={props.supplies}
          mode={mode}
          count={count}
          allocation={props.allocation?.[index]}
        />
      ))}
    </InputFieldGroup>
  );
}
