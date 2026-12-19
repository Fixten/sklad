import zod from "zod";

import { decimalPlaces } from "@/features/Supply/supplyFormRules";
import type { Unit } from "@/features/units";
import { parseAmount } from "@/lib/amount";
import { parseDimension } from "@/lib/squareMeters";

import {
  isValidUnitCount,
  materialRowQuantity,
  type UnitFormValues,
} from "./unitFormValues";

export interface VariantRule {
  unit: Unit;
  hidden: boolean;
}

export const variantRule = (variant?: {
  unit: Unit;
  deleted_at?: string | null;
}): VariantRule | undefined =>
  variant
    ? { unit: variant.unit, hidden: Boolean(variant.deleted_at) }
    : undefined;

export const createUnitFormSchema = (
  getVariant: (variantId: number) => VariantRule | undefined,
) =>
  zod
    .object({
      mode: zod.enum(["produce", "record-existing"]),
      count: zod.string(),
      actualProductionWorkHours: zod.string(),
      additionalCost: zod.string(),
      notes: zod.string().trim(),
      modifications: zod.string().trim(),
      materials: zod.array(
        zod.object({
          materialVariantId: zod.string(),
          actualQuantity: zod.string(),
          length: zod.string(),
          width: zod.string(),
          supplyIds: zod.array(zod.string()),
        }),
      ),
    })
    .superRefine((values, context) => {
      const hours = parseAmount(values.actualProductionWorkHours);
      if (hours === null) {
        if (values.mode === "produce") {
          context.addIssue({
            code: "custom",
            path: ["actualProductionWorkHours"],
            message: "Укажите часы производства",
          });
        }
      } else if (hours < 0) {
        context.addIssue({
          code: "custom",
          path: ["actualProductionWorkHours"],
          message: "Часы не могут быть отрицательными",
        });
      } else if (decimalPlaces(hours) > 3) {
        context.addIssue({
          code: "custom",
          path: ["actualProductionWorkHours"],
          message: "Не больше трёх знаков после запятой",
        });
      }

      const cost = parseAmount(values.additionalCost);
      if (cost === null || cost < 0) {
        context.addIssue({
          code: "custom",
          path: ["additionalCost"],
          message: "Укажите дополнительные расходы",
        });
      } else if (decimalPlaces(cost) > 2) {
        context.addIssue({
          code: "custom",
          path: ["additionalCost"],
          message: "Не больше двух знаков после запятой",
        });
      }

      if (
        values.mode === "produce" &&
        !isValidUnitCount(Number(values.count))
      ) {
        context.addIssue({
          code: "custom",
          path: ["count"],
          message: "Количество должно быть от 1 до 100",
        });
      }

      let hiddenReported = false;
      values.materials.forEach((row, index) => {
        const variant = getVariant(Number(row.materialVariantId));

        if (variant?.hidden && !hiddenReported) {
          hiddenReported = true;
          context.addIssue({
            code: "custom",
            path: ["root"],
            message: "Скрыто, восстановите, чтобы продолжить.",
          });
        }

        const hasDimensions =
          row.length.trim() !== "" || row.width.trim() !== "";
        if (variant?.unit === "square_meters" && hasDimensions) {
          if (parseDimension(row.length) === undefined) {
            context.addIssue({
              code: "custom",
              path: ["materials", index, "length"],
              message: "Укажите длину и ширину до трёх знаков",
            });
          }
          if (parseDimension(row.width) === undefined) {
            context.addIssue({
              code: "custom",
              path: ["materials", index, "width"],
              message: "Укажите длину и ширину до трёх знаков",
            });
          }
        } else {
          const quantity = parseAmount(row.actualQuantity);
          if (quantity === null) {
            context.addIssue({
              code: "custom",
              path: ["materials", index, "actualQuantity"],
              message: "Укажите количество",
            });
          } else if (quantity < 0) {
            context.addIssue({
              code: "custom",
              path: ["materials", index, "actualQuantity"],
              message: "Количество не может быть отрицательным",
            });
          } else if (
            variant?.unit === "pieces" &&
            !Number.isInteger(quantity)
          ) {
            context.addIssue({
              code: "custom",
              path: ["materials", index, "actualQuantity"],
              message: "Количество в штуках должно быть целым",
            });
          } else if (variant && decimalPlaces(quantity) > 3) {
            context.addIssue({
              code: "custom",
              path: ["materials", index, "actualQuantity"],
              message: "Не больше трёх знаков после запятой",
            });
          }
        }

        if (values.mode !== "produce") return;

        const quantity = materialRowQuantity(row, variant?.unit);
        if (quantity > 0 && row.supplyIds.length === 0) {
          context.addIssue({
            code: "custom",
            path: ["materials", index, "supplyIds"],
            message: "Выберите поставку",
          });
        }
        if (new Set(row.supplyIds).size !== row.supplyIds.length) {
          context.addIssue({
            code: "custom",
            path: ["materials", index, "supplyIds"],
            message: "Поставка выбрана несколько раз в одной строке.",
          });
        }
      });
    })
    .transform((values: UnitFormValues) => ({
      mode: values.mode,
      count: Number(values.count) || 1,
      actualProductionWorkHours:
        parseAmount(values.actualProductionWorkHours) ?? 0,
      additionalCost: parseAmount(values.additionalCost) ?? 0,
      notes: values.notes || undefined,
      modifications: values.modifications || undefined,
      materials: values.materials.map((row) => ({
        materialVariantId: Number(row.materialVariantId),
        actualQuantity: materialRowQuantity(
          row,
          getVariant(Number(row.materialVariantId))?.unit,
        ),
        supplyIds: row.supplyIds.map(Number),
      })),
    }));

type UnitFormSchema = ReturnType<typeof createUnitFormSchema>;

export type UnitDraft = zod.output<UnitFormSchema>;
