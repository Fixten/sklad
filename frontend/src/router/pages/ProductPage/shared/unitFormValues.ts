import type { Unit } from "@/features/units";
import { parseAmount } from "@/lib/amount";
import { squareMetersFrom } from "@/lib/squareMeters";

export type UnitFormMode = "produce" | "record-existing";

export interface UnitMaterialRowValues {
  materialVariantId: string;
  actualQuantity: string;
  length: string;
  width: string;
  supplyIds: string[];
}

export interface UnitFormValues {
  mode: UnitFormMode;
  count: string;
  actualProductionWorkHours: string;
  additionalCost: string;
  notes: string;
  modifications: string;
  materials: UnitMaterialRowValues[];
}

export const emptyUnitFormValues: UnitFormValues = {
  mode: "produce",
  count: "1",
  actualProductionWorkHours: "",
  additionalCost: "0",
  notes: "",
  modifications: "",
  materials: [],
};

export const isValidUnitCount = (count: number) =>
  Number.isInteger(count) && count >= 1 && count <= 100;

export function unitCount(raw: string): number {
  const count = Number(raw);

  return isValidUnitCount(count) ? count : 1;
}

export function materialRowQuantity(
  row: Pick<UnitMaterialRowValues, "actualQuantity" | "length" | "width">,
  unit?: Unit,
): number {
  if (unit === "square_meters") {
    return (
      squareMetersFrom(row.length, row.width) ??
      parseAmount(row.actualQuantity) ??
      0
    );
  }

  return parseAmount(row.actualQuantity) ?? 0;
}
