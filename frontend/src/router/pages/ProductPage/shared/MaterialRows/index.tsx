import { useFormContext, useWatch } from "react-hook-form";

import type { MaterialModel } from "@/features/Material/Material.model";
import type { SupplyModel } from "@/features/Supply/Supply.model";
import type { VariantModel } from "@/features/Variant/Variant.model";
import InputFieldGroup from "@ui/InputFieldGroup";
import Typography from "@ui/Typography";

import { allocationForRows } from "../allocation";
import {
  materialRowQuantity,
  unitCount,
  type UnitFormValues,
} from "../unitFormValues";

import MaterialRow from "./MaterialRow";

interface Props {
  variantMap: Map<number, VariantModel>;
  materialMap: Map<number, MaterialModel>;
  supplies: SupplyModel[];
  showAllocation?: boolean;
}

export default function MaterialRows(props: Props) {
  const { control } = useFormContext<UnitFormValues>();
  const rows = useWatch({ control, name: "materials" });
  const mode = useWatch({ control, name: "mode" });
  const count = useWatch({ control, name: "count" });
  const allocation =
    props.showAllocation && mode === "produce"
      ? allocationForRows(
          rows.map((row) => ({
            quantity: materialRowQuantity(
              row,
              props.variantMap.get(Number(row.materialVariantId))?.unit,
            ),
            supplyIds: row.supplyIds.map(Number),
          })),
          props.supplies,
          unitCount(count),
        )
      : undefined;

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
          allocation={allocation?.[index]}
        />
      ))}
    </InputFieldGroup>
  );
}
