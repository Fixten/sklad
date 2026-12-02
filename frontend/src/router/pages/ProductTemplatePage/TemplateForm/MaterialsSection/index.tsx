import { useFieldArray, useFormContext, useWatch } from "react-hook-form";

import useMaterialData from "@/features/Material/useMaterial";
import { UnitShortLabels } from "@/features/units";
import useVariantData from "@/features/Variant/useVariant";
import { Button } from "@ui/Button";
import { FormInputField } from "@ui/InputField";
import InputFieldGroup from "@ui/InputFieldGroup";
import { FormOptionPicker } from "@ui/OptionPicker";
import type { OptionPickerOption } from "@ui/OptionPicker/OptionPicker";
import Typography from "@ui/Typography";

import type { TemplateFormValues } from "../schema";

export default function MaterialsSection() {
  const { control } = useFormContext<TemplateFormValues>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: "materials",
  });
  const rows = useWatch({ control, name: "materials" });
  const variants = useVariantData();
  const materials = useMaterialData();

  const variantMap = variants.getMap();
  const materialMap = materials.getMap();
  const activeVariants = variants.getActiveData();
  const selectedIds = new Set(rows.map((row) => row.variantId).filter(Boolean));

  const optionLabel = (variantId: number) => {
    const variant = variantMap.get(variantId);
    if (!variant) return `Вариант #${String(variantId)}`;
    const material = materialMap.get(variant.material_id);
    const name = material ? `${variant.name} (${material.name})` : variant.name;
    return variant.deleted_at ? `${name} (Скрыто)` : name;
  };

  const baseOptions: OptionPickerOption[] = activeVariants.map((variant) => {
    const material = materialMap.get(variant.material_id);
    return {
      value: String(variant.id),
      label: material ? `${variant.name} (${material.name})` : variant.name,
    };
  });

  return (
    <InputFieldGroup label="Материалы" className="gap-4">
      {fields.length === 0 ? (
        <Typography className="text-muted-foreground">
          Материалы не добавлены
        </Typography>
      ) : null}

      {fields.map((field, index) => {
        const selected = rows[index]?.variantId ?? "";
        const selectedNum = Number(selected);
        const variant =
          selected !== "" && Number.isFinite(selectedNum)
            ? variantMap.get(selectedNum)
            : undefined;
        const unit = variant ? UnitShortLabels[variant.unit] : undefined;
        const options = baseOptions.filter(
          (option) =>
            option.value === selected || !selectedIds.has(option.value),
        );
        if (
          selected &&
          variant?.deleted_at &&
          !options.some((option) => option.value === selected)
        ) {
          options.unshift({
            value: selected,
            label: optionLabel(selectedNum),
          });
        }

        return (
          <div
            key={field.id}
            className="grid gap-4 sm:grid-cols-[1fr_12rem_auto] sm:items-start"
          >
            <FormOptionPicker
              control={control}
              name={
                `materials.${String(index)}.variantId` as `materials.${number}.variantId`
              }
              label="Вариант"
              options={options}
              loading={variants.query.isLoading}
            />
            <FormInputField
              control={control}
              name={
                `materials.${String(index)}.quantity` as `materials.${number}.quantity`
              }
              label="Количество"
              type="number"
              inputMode="decimal"
              min={variant?.unit === "pieces" ? "1" : "0.001"}
              step={variant?.unit === "pieces" ? "1" : "0.001"}
              unit={unit}
            />
            <div className="sm:pt-8">
              <Button
                variant="ghost"
                onClick={() => remove(index)}
                aria-label="Удалить материал"
              >
                Удалить
              </Button>
            </div>
          </div>
        );
      })}

      <div>
        <Button
          variant="outline"
          onClick={() => append({ variantId: "", quantity: "" })}
        >
          Добавить материал
        </Button>
      </div>
    </InputFieldGroup>
  );
}
