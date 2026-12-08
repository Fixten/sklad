import { eq, inArray } from "drizzle-orm";

import singleton, { Db } from "@/db/index.js";
import { createSingleton } from "@/utils/createSingleton.js";

import { materialVariantSchema } from "../../materialVariant/materialVariant.schema.js";

import { templateMaterialSchema } from "./templateMaterial.schema.js";

import type { TemplateMaterialSchema } from "./templateMaterial.schema.js";
import type { MaterialUnit } from "../../materialVariant/utils/quantity.js";
import type { TransactionClient } from "@/db/transaction.js";

export interface VariantReference {
  id: number;
  unit: MaterialUnit;
  deleted_at: Date | null;
}

export interface TemplateMaterialInput {
  material_variant_id: number;
  default_quantity: number;
}

export interface TemplateMaterialRead extends TemplateMaterialSchema {
  unit: MaterialUnit;
}

export class TemplateMaterialRepository {
  static getSingleton = createSingleton(() => new TemplateMaterialRepository());

  private schema = templateMaterialSchema;

  constructor(private db: Db<Record<string, unknown>> = singleton) {}

  private selectMaterials(tx?: TransactionClient) {
    return (tx ?? this.db.client)
      .select({
        id: this.schema.id,
        product_template_id: this.schema.product_template_id,
        material_variant_id: this.schema.material_variant_id,
        default_quantity: this.schema.default_quantity,
        created_at: this.schema.created_at,
        updated_at: this.schema.updated_at,
        deleted_at: this.schema.deleted_at,
        unit: materialVariantSchema.unit,
      })
      .from(this.schema)
      .innerJoin(
        materialVariantSchema,
        eq(this.schema.material_variant_id, materialVariantSchema.id),
      );
  }

  getMaterials(
    templateId: number,
    tx?: TransactionClient,
  ): TemplateMaterialRead[] {
    return this.selectMaterials(tx)
      .where(eq(this.schema.product_template_id, templateId))
      .all();
  }

  getMaterialsFor(
    templateIds: number[],
    tx?: TransactionClient,
  ): Map<number, TemplateMaterialRead[]> {
    const grouped = new Map<number, TemplateMaterialRead[]>();
    if (templateIds.length === 0) return grouped;
    const rows = this.selectMaterials(tx)
      .where(inArray(this.schema.product_template_id, templateIds))
      .all();
    for (const row of rows) {
      const materials = grouped.get(row.product_template_id) ?? [];
      materials.push(row);
      grouped.set(row.product_template_id, materials);
    }
    return grouped;
  }

  getVariantReference(
    variantId: number,
    tx?: TransactionClient,
  ): VariantReference | undefined {
    return (tx ?? this.db.client)
      .select({
        id: materialVariantSchema.id,
        unit: materialVariantSchema.unit,
        deleted_at: materialVariantSchema.deleted_at,
      })
      .from(materialVariantSchema)
      .where(eq(materialVariantSchema.id, variantId))
      .get();
  }

  replaceForTemplate(
    templateId: number,
    materials: TemplateMaterialInput[],
    tx?: TransactionClient,
  ): void {
    const client = tx ?? this.db.client;
    client
      .delete(this.schema)
      .where(eq(this.schema.product_template_id, templateId))
      .run();
    if (materials.length === 0) return;
    client
      .insert(this.schema)
      .values(
        materials.map((material) => ({
          ...material,
          product_template_id: templateId,
        })),
      )
      .run();
  }

  deleteForTemplate(templateId: number, tx?: TransactionClient): void {
    (tx ?? this.db.client)
      .delete(this.schema)
      .where(eq(this.schema.product_template_id, templateId))
      .run();
  }
}
