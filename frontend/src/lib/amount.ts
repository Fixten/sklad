const amountFormat = new Intl.NumberFormat("ru-RU", {
  maximumFractionDigits: 2,
});

const quantityFormat = new Intl.NumberFormat("ru-RU", {
  maximumFractionDigits: 3,
});

const whitespace = /[\s\u00a0\u202f]/g;
const separators = /[.,]/g;

const canonicalAmount = (raw: string) => {
  const compact = raw.replace(whitespace, "");
  const lastSeparator = Math.max(
    compact.lastIndexOf(","),
    compact.lastIndexOf("."),
  );

  if (lastSeparator === -1) return compact;

  const integerPart = compact.slice(0, lastSeparator).replace(separators, "");
  const fractionPart = compact.slice(lastSeparator + 1).replace(separators, "");

  return `${integerPart}.${fractionPart}`;
};

export const parseAmount = (raw: string): number | null => {
  const normalized = canonicalAmount(raw);

  if (!normalized) return null;

  const value = Number(normalized);

  return Number.isFinite(value) ? value : null;
};

export const formatAmount = (value: number) =>
  amountFormat.format(value).replace(/[\u00a0\u202f]/g, " ");

export const formatQuantity = (value: number) =>
  quantityFormat.format(value).replace(/[\u00a0\u202f]/g, " ");
