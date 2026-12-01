export const CATALOG_LEVELS = [
  { key: "variants", label: "Варианты", heading: "Все варианты" },
  { key: "materials", label: "Материалы", heading: "Все материалы" },
  { key: "types", label: "Типы", heading: "Все типы" },
] as const;

export type CatalogLevel = (typeof CATALOG_LEVELS)[number]["key"];

export function parseCatalogLevel(value: string): CatalogLevel {
  const match = CATALOG_LEVELS.find((level) => level.key === value);
  return match?.key ?? "materials";
}

export function getCatalogLevelHeading(level: CatalogLevel): string {
  const match = CATALOG_LEVELS.find((item) => item.key === level);
  return match?.heading ?? "Все материалы";
}
