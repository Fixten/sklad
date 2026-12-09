import { generatePath } from "react-router";

import type { MaterialModel } from "@/features/Material/Material.model";
import type { MaterialTypeModel } from "@/features/MaterialType/MaterialType.model";
import useSupplierData from "@/features/Supplier/useSupplier";
import useSupplyData from "@/features/Supply/useSupply";
import type { VariantModel } from "@/features/Variant/Variant.model";
import CardGrid from "@/router/pages/MaterialPage/Catalog/CardGrid";
import SuppliesEmpty from "@/router/pages/MaterialPage/SuppliesPage/SuppliesEmpty";
import SupplyCard from "@/router/pages/MaterialPage/SuppliesPage/SupplyCard";
import { resolveSupplyContext } from "@/router/pages/MaterialPage/SuppliesPage/supplyContext";
import pathsRouter from "@/router/paths.router";

interface Props {
  variantId: number;
  hidden: boolean;
  variants: ReadonlyMap<number, VariantModel>;
  materials: ReadonlyMap<number, MaterialModel>;
  types: ReadonlyMap<number, MaterialTypeModel>;
}

export default function SupplyCards(props: Props) {
  const supplies = useSupplyData({ material_variant_id: props.variantId });
  const suppliers = useSupplierData();
  const createTo = `${pathsRouter.supply}?variant=${String(props.variantId)}`;
  const hasHidden = supplies.getAllData().some((supply) => !!supply.deleted_at);
  const items = supplies.getActiveData().map((supply) => ({
    supply,
    context: resolveSupplyContext(supply, {
      variants: props.variants,
      materials: props.materials,
      types: props.types,
      suppliers: suppliers.getMap(),
    }),
    to: generatePath(pathsRouter.supplyItem, {
      supplyId: String(supply.id),
    }),
  }));

  return (
    <CardGrid
      loading={supplies.query.isLoading || suppliers.query.isLoading}
      count={items.length}
      empty={
        <SuppliesEmpty
          message={hasHidden ? "Нет активных поставок" : undefined}
          createTo={props.hidden ? undefined : createTo}
        />
      }
    >
      {items.map((item) => (
        <SupplyCard
          key={item.supply.id}
          supply={item.supply}
          context={item.context}
          to={item.to}
        />
      ))}
    </CardGrid>
  );
}
