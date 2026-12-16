import { useFormContext, useWatch } from "react-hook-form";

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

export default function SearchField(props: Props) {
  const { isLoading, getCatalogWithNames } = useVariantsCatalog();
  const { control, setValue } = useFormContext<SupplyBatchFormValues>();
  const variantId = useWatch({
    control,
    name: rowField(props.rowId, "variantId"),
  });

  function applyTarget(row: CatalogItemWithName) {
    setValue(
      rowField(props.rowId, "typeId"),
      String(row.type.id),
      writeOptions,
    );
    setValue(
      rowField(props.rowId, "materialId"),
      String(row.material.id),
      writeOptions,
    );
    setValue(
      rowField(props.rowId, "variantId"),
      String(row.variant.id),
      writeOptions,
    );
    setValue(rowField(props.rowId, "unit"), row.unit, writeOptions);
  }

  const catalog = getCatalogWithNames();
  const options = catalog.map((item) => ({
    value: String(item.variant.id),
    label: `${item.material.name} - ${item.variant.name}`,
    keywords: [item.type.name, item.material.name],
  }));

  function onSelect(value: string) {
    const row = catalog.find((item) => item.variant.id === Number(value));

    if (row) {
      applyTarget(row);
    }
  }

  return (
    <OptionPicker
      label="Поиск"
      listLabel="Варианты"
      placeholder="Название, тип или вариант"
      loading={isLoading}
      options={options}
      value={variantId}
      onSelect={onSelect}
    />
  );
}
