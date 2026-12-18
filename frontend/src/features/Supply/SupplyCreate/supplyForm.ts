import zod from "zod";

import {
  PRICE_MODES,
  purchasePriceFromInput,
  quantityFromInput,
  validateActivePrice,
  validateQuantity,
} from "@/features/Supply/supplyFormRules";
import { UnitSchema } from "@/features/units";

const quantitySchema = zod.string();
const priceModeSchema = zod.enum(PRICE_MODES);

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
      price: zod.string(),
      pricePerUnit: zod.string(),
      priceMode: priceModeSchema,
      supplierId: zod.string(),
      description: zod.string().trim(),
      url: zod.string().trim(),
    })
    .superRefine((values, context) => {
      validateQuantity(values, context);
      validateActivePrice(values, context);
    })
    .transform((values) => {
      const quantity = quantityFromInput(values);

      return {
        variantId: Number(values.variantId),
        quantity,
        purchasePrice: purchasePriceFromInput({
          ...values,
          quantity: String(quantity),
        }),
        supplierId:
          values.supplierId === "" ? undefined : Number(values.supplierId),
        description: values.description || undefined,
        url: values.url || undefined,
      };
    });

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
  pricePerUnit: "",
  priceMode: "total",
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
  price: zod.string(),
  pricePerUnit: zod.string(),
  priceMode: priceModeSchema,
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
        validateActivePrice(row, context, ["rows", index]);
      });
    })
    .transform((values) => ({
      supplierId:
        values.supplierId === "" ? undefined : Number(values.supplierId),
      description: values.description || undefined,
      rows: values.rows.map((row) => {
        const quantity = quantityFromInput(row);

        return {
          variantId: Number(row.variantId),
          quantity,
          purchasePrice: purchasePriceFromInput({
            ...row,
            quantity: String(quantity),
          }),
          url: row.url || undefined,
        };
      }),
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
  pricePerUnit: "",
  priceMode: "total",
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
    pricePerUnit: legacy.pricePerUnit ?? "",
    priceMode: legacy.priceMode ?? "total",
  };
};
