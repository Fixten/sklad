import { parseAmount } from "@/lib/amount";

const withinThreeDecimals = (value: number) =>
  Number(value.toFixed(3)) === value;

export const parseDimension = (raw: string): number | undefined => {
  const value = parseAmount(raw);

  if (value === null || value <= 0) return undefined;
  if (!withinThreeDecimals(value)) return undefined;

  return value;
};

export const squareMetersFrom = (
  length: string,
  width: string,
): number | undefined => {
  const first = parseDimension(length);
  const second = parseDimension(width);

  if (first === undefined || second === undefined) return undefined;

  return Math.round(first * second * 1000) / 1000;
};
