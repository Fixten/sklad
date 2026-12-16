import zod from "zod";

import {
  decimalPlaces,
  quantityFromInput,
  validateQuantity,
} from "@/features/Supply/supplyFormRules";
import type { Unit } from "@/features/units";
import { parseAmount } from "@/lib/amount";

const hoursValue = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed) return null;

  return parseAmount(trimmed);
};

export interface MaterialVariantRule {
  unit: Unit;
  hidden: boolean;
}

export const createTemplateFormSchema = (
  getVariant: (variantId: number) => MaterialVariantRule | undefined,
) =>
  zod
    .object({
      name: zod.string().trim().min(1, "Укажите название"),
      description: zod.string().trim(),
      productionInstructions: zod.string().trim(),
      drawingDescription: zod.string().trim(),
      expectedProductionHours: zod.string(),
      developmentHours: zod.string(),
      materials: zod.array(
        zod.object({
          variantId: zod.string(),
          quantity: zod.string(),
          length: zod.string(),
          width: zod.string(),
        }),
      ),
    })
    .superRefine((values, context) => {
      const hoursFields = [
        ["expectedProductionHours", values.expectedProductionHours],
        ["developmentHours", values.developmentHours],
      ] as const;

      for (const [path, raw] of hoursFields) {
        const trimmed = raw.trim();
        if (!trimmed) continue;

        const parsed = parseAmount(trimmed);
        if (parsed === null || parsed < 0) {
          context.addIssue({
            code: "custom",
            path: [path],
            message: "Часы не могут быть отрицательными",
          });
          continue;
        }

        if (decimalPlaces(parsed) > 3) {
          context.addIssue({
            code: "custom",
            path: [path],
            message: "Не больше трёх знаков после запятой",
          });
        }
      }

      const seen = new Set<number>();
      values.materials.forEach((row, index) => {
        const variantId = Number(row.variantId);
        const hasVariant = row.variantId !== "" && Number.isFinite(variantId);
        const variant = hasVariant ? getVariant(variantId) : undefined;

        if (!hasVariant) {
          context.addIssue({
            code: "custom",
            path: ["materials", index, "variantId"],
            message: "Выберите вариант",
          });
        } else if (seen.has(variantId)) {
          context.addIssue({
            code: "custom",
            path: ["materials", index, "variantId"],
            message: "Этот вариант уже добавлен.",
          });
        } else {
          seen.add(variantId);
        }

        if (variant?.hidden) {
          context.addIssue({
            code: "custom",
            path: ["materials", index, "variantId"],
            message: "Скрыто, восстановите, чтобы продолжить.",
          });
        }

        validateQuantity(
          {
            unit: variant?.unit ?? "",
            quantity: row.quantity,
            length: row.length,
            width: row.width,
          },
          context,
          ["materials", index],
        );
      });
    })
    .transform((values) => ({
      name: values.name,
      description: values.description || null,
      production_instructions: values.productionInstructions || null,
      drawing_description: values.drawingDescription || null,
      expected_production_work_hours: hoursValue(
        values.expectedProductionHours,
      ),
      development_work_hours: hoursValue(values.developmentHours),
      materials: values.materials.map((row) => ({
        material_variant_id: Number(row.variantId),
        quantity: quantityFromInput({
          unit: getVariant(Number(row.variantId))?.unit ?? "",
          quantity: row.quantity,
          length: row.length,
          width: row.width,
        }),
      })),
    }));

type TemplateFormSchema = ReturnType<typeof createTemplateFormSchema>;

export type TemplateFormValues = zod.input<TemplateFormSchema>;
export type TemplateDraft = zod.output<TemplateFormSchema>;

export const templateFormDefaults: TemplateFormValues = {
  name: "",
  description: "",
  productionInstructions: "",
  drawingDescription: "",
  expectedProductionHours: "",
  developmentHours: "",
  materials: [],
};

export const templateRenameSchema = zod.object({
  name: zod.string().trim().min(1, "Укажите название"),
});

export type TemplateRenameValues = zod.input<typeof templateRenameSchema>;
