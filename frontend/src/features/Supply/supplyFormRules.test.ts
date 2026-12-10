import { describe, expect, it } from "vitest";

import {
  perUnitFromTotal,
  priceCalculation,
  purchasePriceFromInput,
  totalFromPerUnit,
  truncateToKopecks,
} from "./supplyFormRules";

describe("truncateToKopecks", () => {
  it("rounds down instead of rounding to the nearest kopeck", () => {
    expect(truncateToKopecks(1.239)).toBe(1.23);
    expect(truncateToKopecks(2.999)).toBe(2.99);
    expect(truncateToKopecks(1.15)).toBe(1.15);
  });
});

describe("totalFromPerUnit", () => {
  it("computes the total from a per-unit price and quantity", () => {
    expect(
      totalFromPerUnit({ pricePerUnit: "625", quantity: "20" })?.value,
    ).toBe(12500);
  });

  it("truncates the derived total to kopecks", () => {
    expect(
      totalFromPerUnit({ pricePerUnit: "1.239", quantity: "1" })?.value,
    ).toBe(1.23);
  });

  it("returns undefined when the quantity is not positive", () => {
    expect(
      totalFromPerUnit({ pricePerUnit: "10", quantity: "0" }),
    ).toBeUndefined();
  });
});

describe("perUnitFromTotal", () => {
  it("prefills the per-unit value from a total and quantity", () => {
    expect(perUnitFromTotal({ price: "12500", quantity: "20" })).toBe(625);
  });

  it("returns undefined when the quantity is not positive", () => {
    expect(perUnitFromTotal({ price: "10", quantity: "" })).toBeUndefined();
  });
});

describe("priceCalculation", () => {
  it("derives the unit cost without a selected unit", () => {
    expect(
      priceCalculation("total", {
        price: "500",
        pricePerUnit: "",
        quantity: "2",
      }),
    ).toEqual({
      label: "Цена за единицу",
      value: "250 ₽",
      formula: "500 ₽ ÷ 2",
    });
  });

  it("derives the total in per-unit mode", () => {
    expect(
      priceCalculation(
        "per_unit",
        { price: "", pricePerUnit: "250", quantity: "2" },
        "meters",
      ),
    ).toEqual({
      label: "Цена закупки, всего",
      value: "500 ₽",
      formula: "250 ₽ × 2 м",
    });
  });
});

describe("purchasePriceFromInput", () => {
  it("submits the derived total in per-unit mode", () => {
    expect(
      purchasePriceFromInput({
        price: "0",
        pricePerUnit: "625.5",
        priceMode: "per_unit",
        quantity: "3",
      }),
    ).toBe(1876.5);
  });

  it("submits the entered total in total mode", () => {
    expect(
      purchasePriceFromInput({
        price: "24000",
        pricePerUnit: "",
        priceMode: "total",
        quantity: "8",
      }),
    ).toBe(24000);
  });
});
