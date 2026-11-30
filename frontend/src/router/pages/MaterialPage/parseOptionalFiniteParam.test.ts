import { describe, expect, it } from "vitest";

import { parseOptionalFiniteParam } from "./parseOptionalFiniteParam";

describe("parseOptionalFiniteParam", () => {
  it("returns undefined for null", () => {
    expect(parseOptionalFiniteParam(null)).toBeUndefined();
  });

  it("returns undefined for empty string", () => {
    expect(parseOptionalFiniteParam("")).toBeUndefined();
  });

  it("returns number for finite integer string", () => {
    expect(parseOptionalFiniteParam("5")).toBe(5);
  });

  it("returns number for finite float string", () => {
    expect(parseOptionalFiniteParam("3.14")).toBe(3.14);
  });

  it("returns undefined for non-numeric string", () => {
    expect(parseOptionalFiniteParam("abc")).toBeUndefined();
  });

  it("returns undefined for NaN-like values", () => {
    expect(parseOptionalFiniteParam("NaN")).toBeUndefined();
  });
});
