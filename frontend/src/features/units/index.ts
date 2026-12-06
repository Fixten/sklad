import zod from "zod";

import type { components } from "@/api/schema";

export type Unit = components["schemas"]["MaterialVariant"]["unit"];

export const UnitSchema = zod.enum(["meters", "pieces", "square_meters"]);

export const UnitLabels: Record<Unit, string> = {
  meters: "метр",
  pieces: "штука",
  square_meters: "квадратный метр",
};

export const UnitHints: Record<Unit, string> = {
  meters: "В метрах",
  pieces: "В штуках",
  square_meters: "В квадратных метрах",
};

export const UnitShortLabels: Record<Unit, string> = {
  meters: "м",
  pieces: "шт",
  square_meters: "м²",
};

export const UnitOptions = [
  { value: "meters", label: UnitLabels.meters },
  { value: "pieces", label: UnitLabels.pieces },
  { value: "square_meters", label: UnitLabels.square_meters },
] satisfies { value: Unit; label: string }[];
