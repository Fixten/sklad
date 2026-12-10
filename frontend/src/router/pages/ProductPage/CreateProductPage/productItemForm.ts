import zod from "zod";

import type { ProductTemplateModel } from "@/features/ProductTemplate/ProductTemplate.model";
import { decimalPlaces } from "@/features/Supply/supplyFormRules";
import type { Unit } from "@/features/units";
import { parseAmount } from "@/lib/amount";

export interface SupplyAllocationRow {
  needed: number;
  covered: number;
  shortfall: number;
  takes: ReadonlyMap<number, number>;
}

export function supplyAllocation(
  rows: { quantity: number; supplyIds: number[] }[],
  remainingById: ReadonlyMap<number, number>,
  count: number,
): SupplyAllocationRow[] {
  const remaining = new Map(remainingById);

  return rows.map((row) => {
    const needed = row.quantity * count;
    let leftToCover = needed;
    const takes = new Map<number, number>();

    for (const supplyId of row.supplyIds) {
      if (leftToCover <= 0) break;
      const available = remaining.get(supplyId) ?? 0;
      const amount = Math.min(available, leftToCover);
      if (amount <= 0) continue;
      takes.set(supplyId, amount);
      remaining.set(supplyId, available - amount);
      leftToCover -= amount;
    }

    return {
      needed,
      covered: needed - leftToCover,
      shortfall: leftToCover,
      takes,
    };
  });
}

export const isValidBatchCount = (count: number) =>
  Number.isInteger(count) && count >= 1 && count <= 100;

export function batchCount(batch: boolean, raw: string): number {
  const count = Number(raw);
  return batch && isValidBatchCount(count) ? count : 1;
}

export const createProductItemFormSchema = (
  getUnit: (variantId: number) => Unit | undefined,
) =>
  zod
    .object({
      mode: zod.enum(["produce", "record-existing"]),
      batch: zod.boolean(),
      templateId: zod.string().min(1, "Выберите шаблон"),
      count: zod.string(),
      actualProductionWorkHours: zod.string(),
      additionalCost: zod.string(),
      notes: zod.string().trim(),
      modifications: zod.string().trim(),
      materials: zod
        .array(
          zod.object({
            materialVariantId: zod.string(),
            actualQuantity: zod.string(),
            supplyIds: zod.array(zod.string()),
          }),
        )
        .min(1, "Выберите шаблон"),
    })
    .superRefine((values, context) => {
      const hours = parseAmount(values.actualProductionWorkHours);
      if (hours === null || hours < 0) {
        context.addIssue({
          code: "custom",
          path: ["actualProductionWorkHours"],
          message: "Укажите часы производства",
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

      if (values.batch && values.mode === "produce") {
        const count = Number(values.count);
        if (!isValidBatchCount(count)) {
          context.addIssue({
            code: "custom",
            path: ["count"],
            message: "Укажите количество от 1 до 100",
          });
        }
      }

      values.materials.forEach((row, index) => {
        const quantity = parseAmount(row.actualQuantity);
        const unit = getUnit(Number(row.materialVariantId));
        if (quantity === null || quantity < 0) {
          context.addIssue({
            code: "custom",
            path: ["materials", index, "actualQuantity"],
            message: "Укажите количество",
          });
        } else if (unit === "pieces" && !Number.isInteger(quantity)) {
          context.addIssue({
            code: "custom",
            path: ["materials", index, "actualQuantity"],
            message: "Количество в штуках должно быть целым",
          });
        } else if (unit && decimalPlaces(quantity) > 3) {
          context.addIssue({
            code: "custom",
            path: ["materials", index, "actualQuantity"],
            message: "Не больше трёх знаков после запятой",
          });
        }
      });
    })
    .transform((values) => ({
      mode: values.mode,
      batch: values.batch,
      templateId: Number(values.templateId),
      count: Number(values.count),
      actualProductionWorkHours:
        parseAmount(values.actualProductionWorkHours) ?? 0,
      additionalCost: parseAmount(values.additionalCost) ?? 0,
      notes: values.notes || undefined,
      modifications: values.modifications || undefined,
      materials: values.materials.map((row) => ({
        materialVariantId: Number(row.materialVariantId),
        actualQuantity: parseAmount(row.actualQuantity) ?? 0,
        supplyIds: row.supplyIds.map(Number),
      })),
    }));

type ProductItemFormSchema = ReturnType<typeof createProductItemFormSchema>;

export type ProductItemFormValues = zod.input<ProductItemFormSchema>;
export type ProductItemDraft = zod.output<ProductItemFormSchema>;

export const emptyProductItemFormValues: ProductItemFormValues = {
  mode: "produce",
  batch: false,
  templateId: "",
  count: "1",
  actualProductionWorkHours: "",
  additionalCost: "0",
  notes: "",
  modifications: "",
  materials: [],
};

export function templateToFormValues(
  template: ProductTemplateModel,
): Pick<
  ProductItemFormValues,
  "templateId" | "actualProductionWorkHours" | "materials"
> {
  return {
    templateId: String(template.id),
    actualProductionWorkHours:
      template.expected_production_work_hours == null
        ? ""
        : String(template.expected_production_work_hours),
    materials: template.materials.map((row) => ({
      materialVariantId: String(row.material_variant_id),
      actualQuantity: String(row.quantity),
      supplyIds: [],
    })),
  };
}
