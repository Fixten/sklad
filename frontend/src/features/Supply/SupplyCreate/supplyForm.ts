import zod from "zod";

import {
  quantityFromInput,
  validateQuantity,
} from "@/features/Supply/supplyFormRules";
import { UnitSchema } from "@/features/units";
import { parseAmount } from "@/lib/amount";

const quantitySchema = zod.string();

const priceSchema = zod.string().refine((value) => {
  const parsed = parseAmount(value);

  return parsed !== null && parsed >= 0;
}, "Укажите цену закупки");

export const createSupplyFormSchema = () =>
  zod
    .object({
      typeId: zod.string(),
      materialId: zod.string(),
      variantId: zod.string().min(1, "Выберите"),
      unit: zod.union([zod.literal(""), UnitSchema]),
      quantity: quantitySchema,
      length: zod.string(),
      width: zod.string(),
      price: priceSchema,
      supplierId: zod.string(),
      description: zod.string().trim(),
      url: zod.string().trim(),
    })
    .superRefine((values, context) => {
      validateQuantity(values, context);
    })
    .transform((values) => ({
      variantId: Number(values.variantId),
      quantity: quantityFromInput(values),
      purchasePrice: parseAmount(values.price) ?? 0,
      supplierId:
        values.supplierId === "" ? undefined : Number(values.supplierId),
      description: values.description || undefined,
      url: values.url || undefined,
    }));

type SupplyFormSchema = ReturnType<typeof createSupplyFormSchema>;

export type SupplyFormValues = zod.input<SupplyFormSchema>;
export type SupplyDraft = zod.output<SupplyFormSchema>;

export const supplyFormDefaults: SupplyFormValues = {
  typeId: "",
  materialId: "",
  variantId: "",
  unit: "",
  quantity: "",
  length: "",
  width: "",
  price: "",
  supplierId: "",
  description: "",
  url: "",
};

const supplyRowObjectSchema = zod.object({
  typeId: zod.string(),
  materialId: zod.string(),
  variantId: zod.string().min(1, "Выберите"),
  unit: zod.union([zod.literal(""), UnitSchema]),
  quantity: quantitySchema,
  length: zod.string(),
  width: zod.string(),
  price: priceSchema,
  url: zod.string().trim(),
});

export const createSupplyBatchFormSchema = () =>
  zod
    .object({
      supplierId: zod.string(),
      description: zod.string().trim(),
      rows: zod.array(supplyRowObjectSchema).min(1),
    })
    .superRefine((values, context) => {
      values.rows.forEach((row, index) => {
        validateQuantity(row, context, ["rows", index]);
      });
    })
    .transform((values) => ({
      supplierId:
        values.supplierId === "" ? undefined : Number(values.supplierId),
      description: values.description || undefined,
      rows: values.rows.map((row) => ({
        variantId: Number(row.variantId),
        quantity: quantityFromInput(row),
        purchasePrice: parseAmount(row.price) ?? 0,
        url: row.url || undefined,
      })),
    }));

type SupplyBatchFormSchema = ReturnType<typeof createSupplyBatchFormSchema>;

export type SupplyBatchFormValues = zod.input<SupplyBatchFormSchema>;
export type SupplyBatchDraft = zod.output<SupplyBatchFormSchema>;
export type SupplyBatchRowValues = SupplyBatchFormValues["rows"][number];

export const rowField = <K extends keyof SupplyBatchRowValues>(
  rowId: number,
  field: K,
) => `rows.${String(rowId)}.${field}` as `rows.${number}.${K}`;

export const supplyRowDefaults: SupplyBatchRowValues = {
  typeId: "",
  materialId: "",
  variantId: "",
  unit: "",
  quantity: "",
  length: "",
  width: "",
  price: "",
  url: "",
};

export const supplyBatchFormDefaults: SupplyBatchFormValues = {
  supplierId: "",
  description: "",
  rows: [{ ...supplyRowDefaults }],
};

export const withDimensionFields = (row: SupplyBatchRowValues) => {
  const legacy = row as Partial<SupplyBatchRowValues>;

  return {
    ...row,
    length: legacy.length ?? "",
    width: legacy.width ?? "",
  };
};
