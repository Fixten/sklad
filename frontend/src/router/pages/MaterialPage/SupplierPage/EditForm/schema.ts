import zod from "zod";

export const supplierEditSchema = zod
  .object({
    name: zod.string().trim().min(1, "Укажите название"),
    description: zod.string().trim(),
    url: zod.string().trim(),
    contact: zod.string().trim(),
  })
  .transform((values) => ({
    name: values.name,
    description: values.description || undefined,
    url: values.url || undefined,
    contact: values.contact || undefined,
  }));

export type SupplierEditValues = zod.input<typeof supplierEditSchema>;
export type SupplierEditDraft = zod.output<typeof supplierEditSchema>;
