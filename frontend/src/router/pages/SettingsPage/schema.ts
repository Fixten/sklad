import zod from "zod";

export const settingsSchema = zod
  .object({
    workHourCost: zod
      .string()
      .trim()
      .min(1, "Укажите стоимость")
      .regex(/^\d+$/, "Введите целое число рублей"),
  })
  .transform((values) => ({
    work_hour_cost: Number(values.workHourCost) * 100,
  }));

export type SettingsFormValues = zod.input<typeof settingsSchema>;
export type SettingsDraft = zod.output<typeof settingsSchema>;
