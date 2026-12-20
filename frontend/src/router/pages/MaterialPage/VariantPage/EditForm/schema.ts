import zod from "zod";

import { UnitSchema } from "@/features/units";

const photoSchema = zod
  .union([zod.instanceof(File), zod.string()])
  .nullable()
  .optional();

const isHttpUrl = (link: string) => {
  try {
    const url = new URL(link);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

const photoLinkOf = (photo: File | string | null | undefined) => {
  if (typeof photo !== "string") return photo;
  const link = photo.trim();
  return link === "" ? undefined : link;
};

export const variantEditSchema = zod
  .object({
    name: zod.string().trim().min(1, "Укажите название"),
    unit: UnitSchema,
    materialId: zod.string().min(1, "Выберите материал"),
    photo: photoSchema,
  })
  .superRefine((values, context) => {
    const photo = values.photo;
    if (typeof photo !== "string") return;
    const link = photo.trim();
    if (link === "" || isHttpUrl(link)) return;
    context.addIssue({
      code: "custom",
      path: ["photo"],
      message: "Введите корректную ссылку на изображение.",
    });
  })
  .transform((values) => ({
    name: values.name,
    unit: values.unit,
    material_id: Number(values.materialId),
    photo: photoLinkOf(values.photo),
  }));

export type VariantEditValues = zod.input<typeof variantEditSchema>;
export type VariantEditDraft = zod.output<typeof variantEditSchema>;
