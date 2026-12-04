import { useFormContext } from "react-hook-form";

import useVariantsCatalog, {
  type CatalogItemWithName,
} from "@/features/Variant/useVariantsCatalog";
import OptionPicker from "@ui/OptionPicker";

import { rowField } from "../../supplyForm";
import type { SupplyBatchFormValues } from "../../supplyForm";

const writeOptions = { shouldDirty: true, shouldValidate: true } as const;

interface Props {
  rowId: number;
}

export default function SearchField({ rowId }: Props) {
  const { isLoading, getCatalogWithNames } = useVariantsCatalog();
  const { setValue } = useFormContext<SupplyBatchFormValues>();

  function applyTarget(row: CatalogItemWithName) {
    setValue(rowField(rowId, "typeId"), String(row.type.id), writeOptions);
    setValue(
      rowField(rowId, "materialId"),
      String(row.material.id),
      writeOptions,
    );
    setValue(
      rowField(rowId, "variantId"),
      String(row.variant.id),
      writeOptions,
    );
    setValue(rowField(rowId, "unit"), row.unit, writeOptions);
  }

  const catalog = getCatalogWithNames();
  const options = catalog.map((item) => ({
    value: String(item.variant.id),
    label: `${item.material.name} - ${item.variant.name}`,
    keywords: [item.type.name, item.material.name],
  }));

  function onSelect(value: string | number) {
    const variant = catalog.find((v) => v.variant.id === Number(value));
    if (variant) applyTarget(variant);
  }

  return (
    <OptionPicker
      label="Поиск"
      listLabel="Варианты"
      placeholder="Название, тип или вариант"
      loading={isLoading}
      options={options}
      onSelect={onSelect}
    />
  );
}
