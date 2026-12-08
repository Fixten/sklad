import { ErrorMessages } from "@/constants/Errors.js";
import { transaction } from "@/db/transaction.js";
import {
  fromScaledQuantity,
  toScaledQuantity,
} from "@/features/materialVariant/utils/quantity.js";
import SettingsService from "@/features/settings/settings.service.js";
import SupplyService from "@/features/supply/supply.service.js";
import { createSingleton } from "@/utils/createSingleton.js";
import {
  DecimalInput,
  divideTruncated,
  integerToDecimal,
  scaledInteger,
} from "@/utils/decimal.js";
import {
  consumptionCostKopecks,
  kopecksToRub,
  rubToKopecks,
  unitPurchaseCostRub,
} from "@/utils/money.js";

import MaterialUsageService from "../materialUsages/materialUsage.service.js";
import ProductItemStatusService from "../status/productItemStatus.service.js";
import { ProductTemplateService } from "../templates/productTemplate.service.js";

import { ProductItemRepository } from "./productItem.repository.js";

import type {
  ProductItemModel,
  ProductItemSchema,
} from "./productItem.schema.js";
import type {
  ProductItemBatchCreate,
  ProductItemCreate,
  ProductItemPatch,
  ProductItemRow,
  ProduceMaterial,
  RecordMaterial,
} from "./productItem.zod.js";
import type { MaterialUsageSchema } from "../materialUsages/materialUsage.schema.js";
import type { TransactionClient } from "@/db/transaction.js";
import type { MaterialUnit } from "@/features/materialVariant/utils/quantity.js";
import type { SupplyAllocationSource } from "@/features/supply/supply.service.js";

type SettingsReader = Pick<SettingsService, "getConfig">;

interface ConsumptionRow {
  id: number;
  supply_id: number;
  material_usage_id: number;
  consumed_quantity: number;
}

interface PreparedRow {
  material_variant_id: number;
  unit: MaterialUnit;
  actual_quantity: number;
  allocations: { supply_id: number; consumed_quantity: number }[];
}

interface PreparedItem {
  model: ProductItemModel;
  rows: PreparedRow[];
}

export class ProductItemService {
  static getSingleton = createSingleton(
    () =>
      new ProductItemService(
        ProductItemRepository.getSingleton(),
        MaterialUsageService.getSingleton(),
        ProductTemplateService.getSingleton(),
        SupplyService.getSingleton(),
        ProductItemStatusService.getSingleton(),
      ),
  );

  constructor(
    private items: ProductItemRepository,
    private usages: MaterialUsageService,
    private templates: ProductTemplateService,
    private supply: SupplyService,
    private status: ProductItemStatusService,
    private settings: SettingsReader = SettingsService.getSingleton(),
    private runTransaction: typeof transaction = transaction,
  ) {}

  getAll(): ProductItemRow[] {
    return this.items.getAll().map((item) => this.decorate(item));
  }

  get(id: number): ProductItemRow {
    return this.decorate(this.items.getById(id));
  }

  create(input: ProductItemCreate): ProductItemRow {
    const prepared = this.prepareCreate(input);
    const id = this.runTransaction((tx) => this.insertItem(prepared, tx));
    return this.get(id);
  }

  createBatch(input: ProductItemBatchCreate): ProductItemRow[] {
    if (!Number.isInteger(input.count) || input.count < 1 || input.count > 100)
      throw new Error(ErrorMessages.INVALID_BATCH_COUNT);

    const template = this.templateMaterials(input.product_template_id);
    this.assertRowsMatch(input.materials, template);
    const batches = this.allocateForItems(
      input.materials,
      template,
      new Map(),
      input.count,
    );
    const model = this.modelFor(input.product_template_id, false, input);

    const ids = this.runTransaction((tx) =>
      batches.map((rows) => this.insertItem({ model, rows }, tx)),
    );
    return ids.map((id) => this.get(id));
  }

  update(id: number, input: ProductItemPatch): ProductItemRow {
    const current = this.items.getById(id);
    const costDriving =
      input.materials !== undefined ||
      input.actual_production_work_hours !== undefined ||
      input.additional_cost !== undefined;
    if (costDriving && this.statusOf(id) === "Sold")
      throw new Error(ErrorMessages.COST_EDIT_WHILE_SOLD);

    const changes: Partial<ProductItemModel> = {};
    if (input.actual_production_work_hours !== undefined)
      changes.actual_production_work_hours = this.toHours(
        input.actual_production_work_hours,
      );
    if (input.additional_cost !== undefined)
      changes.additional_cost = rubToKopecks(input.additional_cost);
    if (input.notes !== undefined) changes.notes = input.notes;
    if (input.modifications !== undefined)
      changes.modifications = input.modifications;

    let rows: PreparedRow[] | undefined;
    if (input.materials !== undefined) {
      const units = this.storedUnits(id);
      this.assertRowsMatch(input.materials, units);
      rows = current.is_recorded_existing
        ? this.prepareRecordRows(this.asRecordRows(input.materials), units)
        : this.allocateRowSet(
            this.asProduceRows(input.materials),
            units,
            new Map(),
            this.releasedFor(id),
          );
    }

    this.runTransaction((tx) => {
      if (Object.keys(changes).length > 0)
        this.items.updateById(id, changes, tx);
      if (rows) this.replaceRows(id, rows, tx);
    });
    return this.get(id);
  }

  delete(id: number): void {
    this.items.getById(id);
    this.runTransaction((tx) => {
      const usageIds = this.usages.getForItem(id, tx).map((usage) => usage.id);
      this.supply.consumptions.deleteForUsages(usageIds, tx);
      this.usages.deleteForItem(id, tx);
      this.status.deleteForItem(id, tx);
      this.items.deleteById(id, tx);
    });
  }

  private prepareCreate(input: ProductItemCreate): PreparedItem {
    const template = this.templateMaterials(input.product_template_id);
    this.assertRowsMatch(input.materials, template);
    const rows =
      input.mode === "produce"
        ? this.allocateRowSet(input.materials, template, new Map(), new Map())
        : this.prepareRecordRows(input.materials, template);
    return {
      model: this.modelFor(
        input.product_template_id,
        input.mode === "record-existing",
        input,
      ),
      rows,
    };
  }

  private asProduceRows(
    rows: (ProduceMaterial | RecordMaterial)[],
  ): ProduceMaterial[] {
    return rows.map((row) => {
      if (!("supply_ids" in row)) throw new Error(ErrorMessages.INVALID_MODE);
      return row;
    });
  }

  private asRecordRows(
    rows: (ProduceMaterial | RecordMaterial)[],
  ): RecordMaterial[] {
    return rows.map((row) => {
      if ("supply_ids" in row) throw new Error(ErrorMessages.INVALID_MODE);
      return row;
    });
  }

  private prepareRecordRows(
    rows: RecordMaterial[],
    template: Map<number, MaterialUnit>,
  ): PreparedRow[] {
    return rows.map((row) => {
      const unit = template.get(row.material_variant_id);
      if (!unit) throw new Error(ErrorMessages.MATERIALS_DO_NOT_MATCH_TEMPLATE);
      return {
        material_variant_id: row.material_variant_id,
        unit,
        actual_quantity: this.toQuantity(row.actual_quantity, unit),
        allocations: [],
      };
    });
  }

  private allocateForItems(
    rows: ProduceMaterial[],
    template: Map<number, MaterialUnit>,
    released: Map<number, number>,
    count: number,
  ): PreparedRow[][] {
    const availability = new Map<number, number>();
    return Array.from({ length: count }, () =>
      this.allocateRowSet(rows, template, availability, released),
    );
  }

  private allocateRowSet(
    rows: ProduceMaterial[],
    template: Map<number, MaterialUnit>,
    availability: Map<number, number>,
    released: Map<number, number>,
  ): PreparedRow[] {
    const prepared = rows.map((row) => {
      const unit = template.get(row.material_variant_id);
      if (!unit) throw new Error(ErrorMessages.MATERIALS_DO_NOT_MATCH_TEMPLATE);
      const seen = new Set<number>();
      const sources: SupplyAllocationSource[] = row.supply_ids.map((id) => {
        if (seen.has(id))
          throw new Error(ErrorMessages.DUPLICATE_SUPPLY_SELECTION);
        seen.add(id);
        const source = this.supply.getAllocationSource(id);
        if (source.material_variant_id !== row.material_variant_id)
          throw new Error(ErrorMessages.SUPPLY_NOT_SELECTABLE);
        if (!availability.has(id))
          availability.set(
            id,
            source.quantity -
              source.consumed_quantity +
              (released.get(id) ?? 0),
          );
        return source;
      });
      return {
        material_variant_id: row.material_variant_id,
        unit,
        actual_quantity: this.toQuantity(row.actual_quantity, unit),
        sources,
      };
    });

    return prepared.map((row) => {
      let remaining = row.actual_quantity;
      const allocations: PreparedRow["allocations"] = [];
      for (const source of row.sources) {
        if (remaining === 0) break;
        const available = availability.get(source.id) ?? 0;
        const taken = Math.min(remaining, Math.max(available, 0));
        if (taken > 0) {
          allocations.push({ supply_id: source.id, consumed_quantity: taken });
          availability.set(source.id, available - taken);
          remaining -= taken;
        }
      }
      if (remaining > 0)
        throw new Error(ErrorMessages.INSUFFICIENT_SUPPLY_STOCK);
      return {
        material_variant_id: row.material_variant_id,
        unit: row.unit,
        actual_quantity: row.actual_quantity,
        allocations,
      };
    });
  }

  private releasedFor(itemId: number): Map<number, number> {
    const usageIds = this.usages.getForItem(itemId).map((usage) => usage.id);
    const released = new Map<number, number>();
    for (const consumption of this.supply.consumptions.getForUsages(usageIds))
      released.set(consumption.supply_id, consumption.consumed_quantity);
    return released;
  }

  private insertItem(prepared: PreparedItem, tx: TransactionClient): number {
    const item = this.items.addNew(prepared.model, tx);
    this.writeRows(item.id, prepared.rows, tx);
    this.status.createInitial(item.id, tx);
    return item.id;
  }

  private writeRows(
    itemId: number,
    rows: PreparedRow[],
    tx: TransactionClient,
  ): void {
    const usages: MaterialUsageSchema[] = this.usages.addMany(
      itemId,
      rows.map((row) => ({
        material_variant_id: row.material_variant_id,
        actual_quantity: row.actual_quantity,
      })),
      tx,
    );
    const consumptions = rows.flatMap((row, index) => {
      const usage = usages[index];
      if (!usage) throw new Error(ErrorMessages.ITEM_NOT_FOUND);
      return row.allocations.map((allocation) => ({
        material_usage_id: usage.id,
        ...allocation,
      }));
    });
    this.supply.consumptions.addMany(consumptions, tx);
  }

  private replaceRows(
    itemId: number,
    rows: PreparedRow[],
    tx: TransactionClient,
  ): void {
    const usageIds = this.usages
      .getForItem(itemId, tx)
      .map((usage) => usage.id);
    this.supply.consumptions.deleteForUsages(usageIds, tx);
    this.usages.deleteForItem(itemId, tx);
    this.writeRows(itemId, rows, tx);
  }

  private templateMaterials(id: number): Map<number, MaterialUnit> {
    return new Map<number, MaterialUnit>(
      this.templates
        .getMaterialsForItem(id)
        .map((material) => [material.material_variant_id, material.unit]),
    );
  }

  private storedUnits(itemId: number): Map<number, MaterialUnit> {
    return new Map<number, MaterialUnit>(
      this.items
        .getMaterialUnits(itemId)
        .map((material) => [material.material_variant_id, material.unit]),
    );
  }

  private assertRowsMatch(
    rows: readonly { material_variant_id: number }[],
    template: Map<number, MaterialUnit>,
  ): void {
    const requested = new Set(rows.map((row) => row.material_variant_id));
    if (
      requested.size !== rows.length ||
      requested.size !== template.size ||
      [...requested].some((id) => !template.has(id))
    )
      throw new Error(ErrorMessages.MATERIALS_DO_NOT_MATCH_TEMPLATE);
  }

  private modelFor(
    productTemplateId: number,
    isRecordedExisting: boolean,
    input: Pick<
      ProductItemCreate,
      | "actual_production_work_hours"
      | "additional_cost"
      | "notes"
      | "modifications"
    >,
  ): ProductItemModel {
    return {
      product_template_id: productTemplateId,
      is_recorded_existing: isRecordedExisting,
      notes: input.notes ?? null,
      modifications: input.modifications ?? null,
      actual_production_work_hours: this.toHours(
        input.actual_production_work_hours,
      ),
      additional_cost: rubToKopecks(input.additional_cost),
    };
  }

  private toHours(value: DecimalInput): number {
    const hours = scaledInteger(value, 3, "reject");
    if (hours < 0) throw new Error(ErrorMessages.HOURS_NEGATIVE);
    return hours;
  }

  private toQuantity(value: DecimalInput, unit: MaterialUnit): number {
    const quantity = toScaledQuantity(value, unit);
    if (quantity < 0) throw new Error(ErrorMessages.QUANTITY_NEGATIVE);
    return quantity;
  }

  private statusOf(itemId: number): ProductItemRow["status"] {
    const status = this.status.getOpen(itemId)?.status;
    if (status === "Sold" || status === "Repair" || status === "Reserved")
      return status;
    return "In stock";
  }

  private decorate(item: ProductItemSchema): ProductItemRow {
    const units = this.storedUnits(item.id);
    const usages = this.usages.getForItem(item.id);
    const consumptions: ConsumptionRow[] =
      this.supply.consumptions.getForUsages(usages.map((usage) => usage.id));

    const materials = usages.map((usage) => {
      const unit = units.get(usage.material_variant_id);
      if (!unit) throw new Error(ErrorMessages.ITEM_NOT_FOUND);
      return {
        id: usage.id,
        material_variant_id: usage.material_variant_id,
        unit,
        actual_quantity: fromScaledQuantity(usage.actual_quantity, unit),
        consumptions: consumptions
          .filter((consumption) => consumption.material_usage_id === usage.id)
          .map((consumption) => ({
            id: consumption.id,
            supply_id: consumption.supply_id,
            consumed_quantity: fromScaledQuantity(
              consumption.consumed_quantity,
              unit,
            ),
          })),
      };
    });

    return {
      id: item.id,
      product_template_id: item.product_template_id,
      is_recorded_existing: item.is_recorded_existing ?? false,
      status: this.statusOf(item.id),
      notes: item.notes,
      modifications: item.modifications,
      actual_production_work_hours: integerToDecimal(
        item.actual_production_work_hours,
        3,
      ),
      additional_cost: kopecksToRub(item.additional_cost),
      created_at: item.created_at.toISOString(),
      updated_at: item.updated_at?.toISOString() ?? null,
      cost: item.is_recorded_existing ? null : this.costOf(item, consumptions),
      materials,
    };
  }

  private costOf(
    item: ProductItemSchema,
    consumptions: ConsumptionRow[],
  ): NonNullable<ProductItemRow["cost"]> {
    let materialKopecks = 0;
    for (const consumption of consumptions) {
      const source = this.supply.getCostSource(consumption.supply_id);
      const unitCost = unitPurchaseCostRub(
        source.purchase_price,
        source.quantity,
        source.unit,
      );
      materialKopecks += consumptionCostKopecks(
        unitCost,
        consumption.consumed_quantity,
        source.unit,
      );
    }
    const laborKopecks = divideTruncated(
      item.actual_production_work_hours *
        this.settings.getConfig().work_hour_cost,
      1000,
      0,
    );
    const additionalKopecks = item.additional_cost;
    return {
      material_cost: kopecksToRub(materialKopecks),
      labor_cost: kopecksToRub(laborKopecks),
      additional_cost: kopecksToRub(additionalKopecks),
      total_cost: kopecksToRub(
        materialKopecks + laborKopecks + additionalKopecks,
      ),
    };
  }
}
