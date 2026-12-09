import { useFormContext, useWatch } from "react-hook-form";

import useSupplierData from "@/features/Supplier/useSupplier";
import type { PriceMode } from "@/features/Supply/supplyFormRules";
import { applyPriceMode } from "@/features/Supply/supplyPriceMode";
import { UnitShortLabels } from "@/features/units";
import { squareMetersFrom } from "@/lib/squareMeters";
import { FormInputField } from "@ui/InputField";
import { FieldGroup } from "@ui/InputFieldGroup";
import { FormOptionPicker } from "@ui/OptionPicker";
import type { OptionPickerOption } from "@ui/OptionPicker/OptionPicker";
import { FormSquareMeterQuantity } from "@ui/SquareMeterQuantity";

import type { SupplyDraft, SupplyFormValues } from "../supplyForm";

import PriceFields from "./PriceFields";

export default function DetailsFields() {
  const form = useFormContext<SupplyFormValues, unknown, SupplyDraft>();
  const { control } = form;
  const { getActiveData: getSuppliers, query } = useSupplierData();
  const suppliers = getSuppliers();
  const quantity = useWatch({ control, name: "quantity" });
  const length = useWatch({ control, name: "length" });
  const width = useWatch({ control, name: "width" });
  const unit = useWatch({ control, name: "unit" });

  const options: OptionPickerOption[] = suppliers.map((item) => ({
    value: String(item.id),
    label: item.name,
  }));

  const area =
    unit === "square_meters" ? squareMetersFrom(length, width) : undefined;
  const effectiveQuantity = area === undefined ? quantity : String(area);
  const quantityLimits =
    unit === "pieces"
      ? { min: "1", step: "1" }
      : { min: "0.001", step: "0.001" };

  function handleModeChange(value: string) {
    const write = { shouldDirty: true, shouldValidate: true };
    applyPriceMode(
      value as PriceMode,
      { ...form.getValues(), quantity: effectiveQuantity },
      (field, fieldValue) => {
        form.setValue(field as "price", fieldValue, write);
      },
    );
  }

  return (
    <FieldGroup className="gap-6">
      <div className="grid gap-5 sm:grid-cols-2">
        {unit === "square_meters" ? (
          <FormSquareMeterQuantity
            control={control}
            lengthName="length"
            widthName="width"
            savedQuantity={quantity}
          />
        ) : (
          <FormInputField
            control={control}
            name="quantity"
            label="Количество"
            type="number"
            inputMode="decimal"
            min={quantityLimits.min}
            step={quantityLimits.step}
            unit={unit ? UnitShortLabels[unit] : undefined}
          />
        )}
        <PriceFields
          control={control}
          names={{
            price: "price",
            pricePerUnit: "pricePerUnit",
            priceMode: "priceMode",
          }}
          unit={unit}
          quantity={effectiveQuantity}
          onModeChange={handleModeChange}
        />
      </div>

      <FormOptionPicker
        control={control}
        name="supplierId"
        label="Поставщик"
        options={options}
        loading={query.isLoading}
      />
      <FormInputField control={control} name="description" label="Описание" />
      <FormInputField
        control={control}
        name="url"
        label="Ссылка"
        placeholder="https://…"
      />
    </FieldGroup>
  );
}
