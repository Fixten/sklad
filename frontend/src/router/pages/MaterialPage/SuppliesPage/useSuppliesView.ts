import { useState } from "react";
import { generatePath } from "react-router";

import useMaterialData from "@/features/Material/useMaterial";
import useMaterialTypeData from "@/features/MaterialType/useMaterialType";
import useSupplierData from "@/features/Supplier/useSupplier";
import type { SupplyModel } from "@/features/Supply/Supply.model";
import useSupplyData from "@/features/Supply/useSupply";
import useVariantData from "@/features/Variant/useVariant";
import { supplyStatsByVariant } from "@/router/pages/MaterialPage/Catalog/VariantCards/supplyStats";
import pathsRouter from "@/router/paths.router";

import { resolveSupplyContext, type SupplyContext } from "./supplyContext";

export type { SupplyContext } from "./supplyContext";

export default function useSuppliesView(
  variantParam: string | null,
  showHidden: boolean,
) {
  const supplies = useSupplyData({});
  const suppliers = useSupplierData();
  const variants = useVariantData();
  const materials = useMaterialData();
  const types = useMaterialTypeData();
  const [query, setQuery] = useState("");

  const variant = variantParam
    ? variants.getAllData().find((row) => row.id === Number(variantParam))
    : undefined;
  const supplierMap = suppliers.getMap();
  const variantMap = variants.getMap();
  const materialMap = materials.getMap();
  const typeMap = types.getMap();

  function searchText(supply: SupplyModel, context: SupplyContext): string {
    return [
      supply.description,
      context.supplier?.name,
      context.variant?.name,
      context.material?.name,
      context.type?.name,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
  }

  const variantRows = supplies
    .getAllData()
    .filter((supply) =>
      variant ? supply.material_variant_id === variant.id : true,
    );
  const activeRows = variantRows.filter((supply) => !supply.deleted_at);
  const normalizedQuery = query.trim().toLowerCase();
  const matching = variantRows
    .map((supply) => ({
      supply,
      context: resolveSupplyContext(supply, {
        variants: variantMap,
        materials: materialMap,
        types: typeMap,
        suppliers: supplierMap,
      }),
    }))
    .filter((item) =>
      searchText(item.supply, item.context).includes(normalizedQuery),
    );
  const hasHidden = matching.some((item) => !!item.supply.deleted_at);
  const items = (
    showHidden ? matching : matching.filter((item) => !item.supply.deleted_at)
  ).map((item) => ({
    ...item,
    to: generatePath(pathsRouter.supplyItem, {
      supplyId: String(item.supply.id),
    }),
  }));
  const stock = variant
    ? (supplyStatsByVariant(activeRows).get(variant.id)?.stock ?? 0)
    : 0;
  let createTo = pathsRouter.supply;
  if (variant) {
    createTo = `${pathsRouter.supply}?variant=${String(variant.id)}`;
  } else if (variantParam !== null && variants.query.isLoading) {
    createTo = `${pathsRouter.supply}?variant=${encodeURIComponent(variantParam)}`;
  }

  return {
    items,
    variant,
    stock,
    createTo,
    query,
    setQuery,
    hasHidden,
    loading:
      supplies.query.isLoading ||
      suppliers.query.isLoading ||
      variants.query.isLoading ||
      materials.query.isLoading ||
      types.query.isLoading,
  };
}
