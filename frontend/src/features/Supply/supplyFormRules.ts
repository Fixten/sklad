import type { RefinementCtx } from "zod";

import { UnitShortLabels, type Unit } from "@/features/units";
import { formatAmount, parseAmount } from "@/lib/amount";
import { parseDimension, squareMetersFrom } from "@/lib/squareMeters";

export interface UnitCostValues {
  quantity: string;
  price: string;
}

export interface UnitCostPreview {
  value: number;
  formula: string;
}

/**
 * Counts the fractional digits of a number, including exponent notation
 * (for example, `1e-7` has seven).
 */
export const decimalPlaces = (value: number) => {
  const [coefficient = "", exponentText] = String(value)
    .toLowerCase()
    .split("e");
  const fractionLength = coefficient.split(".")[1]?.length ?? 0;
  const exponent = exponentText === undefined ? 0 : Number(exponentText);

  return Math.max(0, fractionLength - exponent);
};

export interface QuantityValues {
  unit: "" | Unit;
  quantity: string;
  length?: string;
  width?: string;
}

export function validateQuantity(
  values: QuantityValues,
  context: RefinementCtx,
  path: (string | number)[] = [],
) {
  if (values.unit === "square_meters") {
    const length = (values.length ?? "").trim();
    const width = (values.width ?? "").trim();

    if (length !== "" || width !== "") {
      if (parseDimension(length) === undefined) {
        context.addIssue({
          code: "custom",
          path: [...path, "length"],
          message: "Укажите длину и ширину до трёх знаков",
        });
      }
      if (parseDimension(width) === undefined) {
        context.addIssue({
          code: "custom",
          path: [...path, "width"],
          message: "Укажите длину и ширину до трёх знаков",
        });
      }
      const area = squareMetersFrom(length, width);
      if (area !== undefined && area <= 0) {
        context.addIssue({
          code: "custom",
          path: [...path, "length"],
          message: "Площадь должна быть больше нуля",
        });
      }
      return;
    }

    if (values.quantity.trim() === "") {
      context.addIssue({
        code: "custom",
        path: [...path, "length"],
        message: "Укажите количество",
      });
      context.addIssue({
        code: "custom",
        path: [...path, "width"],
        message: "Укажите количество",
      });
      return;
    }
  }

  const quantity = parseAmount(values.quantity) ?? 0;
  if (quantity <= 0) {
    context.addIssue({
      code: "custom",
      path: [...path, "quantity"],
      message: "Укажите количество",
    });
    return;
  }

  if (values.unit === "pieces" && !Number.isInteger(quantity)) {
    context.addIssue({
      code: "custom",
      path: [...path, "quantity"],
      message: "Количество в штуках должно быть целым",
    });
  } else if (values.unit !== "" && decimalPlaces(quantity) > 3) {
    context.addIssue({
      code: "custom",
      path: [...path, "quantity"],
      message: "Не больше трёх знаков после запятой",
    });
  }
}

export const quantityFromInput = (values: QuantityValues) => {
  if (values.unit === "square_meters") {
    return (
      squareMetersFrom(values.length ?? "", values.width ?? "") ??
      parseAmount(values.quantity) ??
      0
    );
  }

  return parseAmount(values.quantity) ?? 0;
};

/**
 * Derives the price per unit and its formula from a lot's total price and
 * quantity.
 *
 * @param values - the lot's quantity and total price as form strings.
 * @param unit - the unit the quantity is measured in.
 * @returns the price per unit and formula, or `undefined` when a value is
 * missing or the quantity is not positive.
 */
export function unitCostPreview(
  values: UnitCostValues,
  unit?: Unit,
): UnitCostPreview | undefined {
  const quantity = parseAmount(values.quantity);
  const price = parseAmount(values.price);

  if (price === null || quantity === null || quantity <= 0) return undefined;

  return {
    value: price / quantity,
    formula: `${formatAmount(price)} ₽ ÷ ${formatAmount(quantity)}${unit ? ` ${UnitShortLabels[unit]}` : ""}`,
  };
}

/**
 * Formats a price-per-unit value, adding the unit's short label when known.
 */
export const formatUnitCost = (value: number, unit?: Unit) =>
  `${formatAmount(value)} ₽${unit ? ` / ${UnitShortLabels[unit]}` : ""}`;

export const PRICE_MODES = ["total", "per_unit"] as const;
export type PriceMode = (typeof PRICE_MODES)[number];

export interface PriceValues {
  price: string;
  pricePerUnit: string;
  priceMode: PriceMode;
  quantity: string;
}

/**
 * Truncates toward zero to two decimals so the displayed derived total matches
 * the kopeck amount the backend stores.
 */
export function truncateToKopecks(value: number) {
  return Math.trunc((value + Number.EPSILON) * 100) / 100;
}

export function totalFromPerUnit(
  values: Pick<PriceValues, "pricePerUnit" | "quantity">,
  unit?: Unit,
): UnitCostPreview | undefined {
  const pricePerUnit = parseAmount(values.pricePerUnit);
  const quantity = parseAmount(values.quantity);

  if (pricePerUnit === null || quantity === null || quantity <= 0)
    return undefined;

  const total = truncateToKopecks(pricePerUnit * quantity);

  return {
    value: total,
    formula: `${formatAmount(pricePerUnit)} ₽ × ${formatAmount(quantity)}${unit ? ` ${UnitShortLabels[unit]}` : ""}`,
  };
}

export function perUnitFromTotal(
  values: Pick<PriceValues, "price" | "quantity">,
): number | undefined {
  const price = parseAmount(values.price);
  const quantity = parseAmount(values.quantity);

  if (price === null || quantity === null || quantity <= 0) return undefined;

  return price / quantity;
}

export function activePriceField(values: PriceValues) {
  return values.priceMode === "per_unit" ? "pricePerUnit" : "price";
}

export function purchasePriceFromInput(values: PriceValues): number {
  if (values.priceMode === "per_unit") {
    return totalFromPerUnit(values)?.value ?? 0;
  }

  return parseAmount(values.price) ?? 0;
}

export interface PriceCalculation {
  label: string;
  value: string;
  formula: string;
}

export function priceCalculation(
  mode: PriceMode,
  values: Pick<PriceValues, "price" | "pricePerUnit" | "quantity">,
  unit?: Unit,
): PriceCalculation | undefined {
  if (mode === "per_unit") {
    const total = totalFromPerUnit(values, unit);
    if (!total) return undefined;

    return {
      label: "Цена закупки, всего",
      value: `${formatAmount(total.value)} ₽`,
      formula: total.formula,
    };
  }

  const unitCost = unitCostPreview(
    { price: values.price, quantity: values.quantity },
    unit,
  );
  if (!unitCost) return undefined;

  return {
    label: "Цена за единицу",
    value: formatUnitCost(unitCost.value, unit),
    formula: unitCost.formula,
  };
}

export function validateActivePrice(
  values: PriceValues,
  context: RefinementCtx,
  path: (string | number)[] = [],
) {
  const field = activePriceField(values);
  const raw = values[field].trim();
  const parsed = parseAmount(raw);

  if (parsed === null && raw !== "") {
    context.addIssue({
      code: "custom",
      path: [...path, field],
      message: "Введите число",
    });
    return;
  }

  if (parsed === null || parsed < 0) {
    context.addIssue({
      code: "custom",
      path: [...path, field],
      message: "Укажите цену закупки",
    });
  }
}
