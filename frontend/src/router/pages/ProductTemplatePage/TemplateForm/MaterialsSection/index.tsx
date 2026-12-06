import { useFieldArray, useFormContext, useWatch } from "react-hook-form";

import useMaterialData from "@/features/Material/useMaterial";
import { UnitShortLabels } from "@/features/units";
import useVariantData from "@/features/Variant/useVariant";
import { Button } from "@ui/Button";
import { Trash2Icon } from "@ui/Icon";
import IconButton from "@ui/IconButton";
import { FormInputField } from "@ui/InputField";
import InputFieldGroup from "@ui/InputFieldGroup";
import { FormOptionPicker } from "@ui/OptionPicker";
import type { OptionPickerOption } from "@ui/OptionPicker/OptionPicker";
import { FormSquareMeterQuantity } from "@ui/SquareMeterQuantity";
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
    const name = material ? `${material.name} - ${variant.name}` : variant.name;
    return variant.deleted_at ? `${name} (Скрыто)` : name;
  };

  const baseOptions: OptionPickerOption[] = activeVariants.map((variant) => {
    const material = materialMap.get(variant.material_id);
    return {
      value: String(variant.id),
      label: material ? `${material.name} - ${variant.name}` : variant.name,
    };
  });

  return (
    <InputFieldGroup label="Материалы">
      {fields.length === 0 ? (
        <div className="flex items-center justify-between gap-4">
          <Typography className="text-muted-foreground">
            Не добавлено
          </Typography>
          <Button
            variant="outline"
            onClick={() =>
              append({ variantId: "", quantity: "", length: "", width: "" })
            }
          >
            Добавить материал
          </Button>
        </div>
      ) : (
        <>
          {fields.map((field, index) => {
            const selected = rows[index]?.variantId ?? "";
            const selectedNum = Number(selected);
            const variant =
              selected !== "" && Number.isFinite(selectedNum)
                ? variantMap.get(selectedNum)
                : undefined;
            const unit = variant ? UnitShortLabels[variant.unit] : undefined;
            const isSquareMeters = variant?.unit === "square_meters";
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
                className={
                  isSquareMeters
                    ? "grid gap-4 sm:grid-cols-[1fr_24rem_auto] sm:items-start"
                    : "grid gap-4 sm:grid-cols-[1fr_12rem_auto] sm:items-start"
                }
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
                {isSquareMeters ? (
                  <FormSquareMeterQuantity
                    control={control}
                    lengthName={
                      `materials.${String(index)}.length` as `materials.${number}.length`
                    }
                    widthName={
                      `materials.${String(index)}.width` as `materials.${number}.width`
                    }
                    savedQuantity={rows[index]?.quantity}
                  />
                ) : (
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
                )}
                <div className="sm:pt-6">
                  <IconButton
                    variant="ghost"
                    aria-label="Удалить материал"
                    title="Удалить материал"
                    onClick={() => remove(index)}
                  >
                    <Trash2Icon aria-hidden="true" />
                  </IconButton>
                </div>
              </div>
            );
          })}

          <div className="flex justify-end">
            <Button
              variant="outline"
              onClick={() =>
                append({ variantId: "", quantity: "", length: "", width: "" })
              }
            >
              Добавить материал
            </Button>
          </div>
        </>
      )}
    </InputFieldGroup>
  );
}
