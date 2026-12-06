import { useFormContext, useWatch } from "react-hook-form";

import useSupplierData from "@/features/Supplier/useSupplier";
import { unitCostPreview } from "@/features/Supply/supplyFormRules";
import { UnitShortLabels } from "@/features/units";
import { squareMetersFrom } from "@/lib/squareMeters";
import { FormInputField } from "@ui/InputField";
import { FieldGroup } from "@ui/InputFieldGroup";
import { FormOptionPicker } from "@ui/OptionPicker";
import type { OptionPickerOption } from "@ui/OptionPicker/OptionPicker";
import { FormSquareMeterQuantity } from "@ui/SquareMeterQuantity";

import type { SupplyDraft, SupplyFormValues } from "../supplyForm";

import Calculations from "./Calculations";

export default function DetailsFields() {
  const { control } = useFormContext<SupplyFormValues, unknown, SupplyDraft>();
  const { getActiveData: getSuppliers, query } = useSupplierData();
  const suppliers = getSuppliers();
  const quantity = useWatch({ control, name: "quantity" });
  const length = useWatch({ control, name: "length" });
  const width = useWatch({ control, name: "width" });
  const price = useWatch({ control, name: "price" });
  const unit = useWatch({ control, name: "unit" });

  const options: OptionPickerOption[] = suppliers.map((item) => ({
    value: String(item.id),
    label: item.name,
  }));

  const area =
    unit === "square_meters" ? squareMetersFrom(length, width) : undefined;
  const unitCost = unit
    ? unitCostPreview(
        { quantity: area === undefined ? quantity : String(area), price },
        unit,
      )
    : undefined;
  const quantityLimits =
    unit === "pieces"
      ? { min: "1", step: "1" }
      : { min: "0.001", step: "0.001" };

  return (
    <FieldGroup className="gap-6">
      {unit === "square_meters" ? (
        <FormSquareMeterQuantity
          control={control}
          lengthName="length"
          widthName="width"
          savedQuantity={quantity}
        />
      ) : null}
      <div className="grid gap-5 sm:grid-cols-2">
        {unit === "square_meters" ? null : (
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
        <FormInputField
          control={control}
          name="price"
          label="Цена закупки, всего"
          type="number"
          inputMode="decimal"
          min="0"
          step="any"
          unit="₽"
        />
      </div>

      {unit && unitCost ? (
        <Calculations unit={unit} unitCost={unitCost} />
      ) : null}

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
