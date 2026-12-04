import zod from "zod";

import { decimalPlaces } from "@/features/Supply/supplyFormRules";
import { UnitSchema } from "@/features/units";
import { parseAmount } from "@/lib/amount";

const amount = (raw: string) => parseAmount(raw) ?? 0;

const quantitySchema = zod
  .string()
  .refine((value) => amount(value) > 0, "Укажите количество");

const priceSchema = zod.string().refine((value) => {
  const parsed = parseAmount(value);

  return parsed !== null && parsed >= 0;
}, "Укажите цену закупки");

const validateRowQuantity = (
  values: { unit: "" | "pieces" | "meters"; quantity: string },
  context: zod.RefinementCtx,
  path: (string | number)[] = [],
) => {
  if (values.unit === "pieces" && !Number.isInteger(amount(values.quantity))) {
    context.addIssue({
      code: "custom",
      path: [...path, "quantity"],
      message: "Количество в штуках должно быть целым",
    });
  } else if (
    values.unit === "meters" &&
    decimalPlaces(amount(values.quantity)) > 3
  ) {
    context.addIssue({
      code: "custom",
      path: [...path, "quantity"],
      message: "Не больше трёх знаков после запятой",
    });
  }
};

export const createSupplyFormSchema = () =>
  zod
    .object({
      typeId: zod.string(),
      materialId: zod.string(),
      variantId: zod.string().min(1, "Выберите"),
      unit: zod.union([zod.literal(""), UnitSchema]),
      quantity: quantitySchema,
      price: priceSchema,
      supplierId: zod.string(),
      description: zod.string().trim(),
      url: zod.string().trim(),
    })
    .superRefine((values, context) => {
      validateRowQuantity(values, context);
    })
    .transform((values) => ({
      variantId: Number(values.variantId),
      quantity: amount(values.quantity),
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
        validateRowQuantity(row, context, ["rows", index]);
      });
    })
    .transform((values) => ({
      supplierId:
        values.supplierId === "" ? undefined : Number(values.supplierId),
      description: values.description || undefined,
      rows: values.rows.map((row) => ({
        variantId: Number(row.variantId),
        quantity: amount(row.quantity),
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
  price: "",
  url: "",
};

export const supplyBatchFormDefaults: SupplyBatchFormValues = {
  supplierId: "",
  description: "",
  rows: [{ ...supplyRowDefaults }],
};
