import { describe, expect, it } from "vitest";

import { formatQuantity, parseAmount } from "./amount";

describe("parseAmount", () => {
  it("parses plain numbers", () => {
    expect(parseAmount("500")).toBe(500);
    expect(parseAmount(" 12.5 ")).toBe(12.5);
    expect(parseAmount("0")).toBe(0);
  });

  it("treats a comma as the decimal separator", () => {
    expect(parseAmount("12,5")).toBe(12.5);
    expect(parseAmount("5,")).toBe(5);
    expect(parseAmount(",5")).toBe(0.5);
  });

  it("ignores thousands separators", () => {
    expect(parseAmount("1 000")).toBe(1000);
    expect(parseAmount("1\u00a0000,50")).toBe(1000.5);
    expect(parseAmount("1.500,50")).toBe(1500.5);
    expect(parseAmount("1,000.50")).toBe(1000.5);
  });

  it("treats the last separator as the decimal one", () => {
    expect(parseAmount("1.234.567,8")).toBe(1234567.8);
    expect(parseAmount("1,234,567.8")).toBe(1234567.8);
  });

  it("rejects empty and non-numeric input", () => {
    expect(parseAmount("")).toBeNull();
    expect(parseAmount("   ")).toBeNull();
    expect(parseAmount("abc")).toBeNull();
    expect(parseAmount("-")).toBeNull();
    expect(parseAmount("1e")).toBeNull();
  });

  it("keeps the sign", () => {
    expect(parseAmount("-1,5")).toBe(-1.5);
  });
});

describe("formatQuantity", () => {
  it("keeps up to three fraction digits for quantities", () => {
    expect(formatQuantity(1.234)).toBe("1,234");
    expect(formatQuantity(2)).toBe("2");
  });
});
