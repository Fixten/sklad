import type { MaterialModel } from "@/features/Material/Material.model";
import type { MaterialTypeModel } from "@/features/MaterialType/MaterialType.model";
import type { SupplierModel } from "@/features/Supplier/Supplier.model";
import type { SupplyModel } from "@/features/Supply/Supply.model";
import type { Unit } from "@/features/units";
import type { VariantModel } from "@/features/Variant/Variant.model";

export interface SupplyContext {
  variant?: VariantModel;
  material?: MaterialModel;
  type?: MaterialTypeModel;
  supplier?: SupplierModel;
  unit: Unit;
}

interface ContextMaps {
  variants: ReadonlyMap<number, VariantModel>;
  materials: ReadonlyMap<number, MaterialModel>;
  types: ReadonlyMap<number, MaterialTypeModel>;
  suppliers: ReadonlyMap<number, SupplierModel>;
}

export function resolveSupplyContext(
  supply: SupplyModel,
  maps: ContextMaps,
): SupplyContext {
  const variant = maps.variants.get(supply.material_variant_id);
  const material = variant
    ? maps.materials.get(variant.material_id)
    : undefined;
  const supplier =
    supply.supplier_id === undefined || supply.supplier_id === null
      ? undefined
      : maps.suppliers.get(supply.supplier_id);

  return {
    variant,
    material,
    type: material ? maps.types.get(material.material_type_id) : undefined,
    supplier,
    unit: variant?.unit ?? supply.unit,
  };
}
