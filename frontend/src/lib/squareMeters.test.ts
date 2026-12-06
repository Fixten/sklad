import { expect, test } from "vitest";

import { parseDimension, squareMetersFrom } from "./squareMeters";

test("computes the area rounded to three decimals", () => {
  expect(squareMetersFrom("1.25", "2")).toBe(2.5);
  expect(squareMetersFrom("1.111", "1.111")).toBe(1.234);
  expect(squareMetersFrom("2,5", "2")).toBe(5);
});

test("accepts comma decimals and rejects invalid dimensions", () => {
  expect(parseDimension("2,5")).toBe(2.5);
  expect(parseDimension("0")).toBeUndefined();
  expect(parseDimension("-1")).toBeUndefined();
  expect(parseDimension("1.0001")).toBeUndefined();
  expect(parseDimension("abc")).toBeUndefined();
});

test("returns no area when either dimension is missing or invalid", () => {
  expect(squareMetersFrom("2", "")).toBeUndefined();
  expect(squareMetersFrom("", "2")).toBeUndefined();
  expect(squareMetersFrom("0", "2")).toBeUndefined();
});
