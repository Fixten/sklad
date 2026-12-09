import { describe, expect, it } from "vitest";

import { valuesForPriceMode } from "./supplyPriceMode";

const values = {
  price: "12500",
  pricePerUnit: "",
  quantity: "20",
};

describe("valuesForPriceMode", () => {
  it("prefills the per-unit price from the entered total", () => {
    expect(valuesForPriceMode("per_unit", values)).toEqual({
      pricePerUnit: "625",
      priceMode: "per_unit",
    });
  });

  it("writes the recalculated total from an edited per-unit price", () => {
    expect(
      valuesForPriceMode("total", { ...values, pricePerUnit: "700" }),
    ).toEqual({ price: "14000", priceMode: "total" });
  });

  it("leaves the per-unit input empty without a quantity", () => {
    expect(valuesForPriceMode("per_unit", { ...values, quantity: "" })).toEqual(
      { pricePerUnit: "", priceMode: "per_unit" },
    );
  });
});
