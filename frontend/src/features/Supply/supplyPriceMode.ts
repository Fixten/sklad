import {
  perUnitFromTotal,
  totalFromPerUnit,
  type PriceMode,
} from "@/features/Supply/supplyFormRules";

export const PRICE_MODE_OPTIONS = [
  { value: "total", label: "Всего" },
  { value: "per_unit", label: "За единицу" },
];

export function valuesForPriceMode(
  mode: PriceMode,
  values: { price: string; pricePerUnit: string; quantity: string },
) {
  if (mode === "per_unit") {
    const perUnit = perUnitFromTotal({
      price: values.price,
      quantity: values.quantity,
    });

    return {
      pricePerUnit:
        perUnit === undefined ? values.pricePerUnit : String(perUnit),
      priceMode: mode,
    };
  }

  const total = totalFromPerUnit({
    pricePerUnit: values.pricePerUnit,
    quantity: values.quantity,
  });

  return {
    price: total === undefined ? values.price : String(total.value),
    priceMode: mode,
  };
}

export function applyPriceMode(
  mode: PriceMode,
  values: { price: string; pricePerUnit: string; quantity: string },
  setField: (field: string, value: string) => void,
) {
  const next = valuesForPriceMode(mode, values);
  if (mode === "per_unit") {
    setField("pricePerUnit", next.pricePerUnit ?? "");
  } else {
    setField("price", next.price ?? "");
  }
  setField("priceMode", mode);
}
