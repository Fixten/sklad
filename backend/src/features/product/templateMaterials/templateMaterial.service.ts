import { createSingleton } from "@/utils/createSingleton.js";

import { TemplateMaterialRepository } from "./templateMaterial.repository.js";

import type {
  TemplateMaterialInput,
  TemplateMaterialRead,
  VariantReference,
} from "./templateMaterial.repository.js";
import type { TransactionClient } from "@/db/transaction.js";

export type { TemplateMaterialInput } from "./templateMaterial.repository.js";
export type { TemplateMaterialRead } from "./templateMaterial.repository.js";
export type { VariantReference } from "./templateMaterial.repository.js";

export default class TemplateMaterialService {
  static getSingleton = createSingleton(
    () =>
      new TemplateMaterialService(TemplateMaterialRepository.getSingleton()),
  );

  constructor(private repository: TemplateMaterialRepository) {}

  getMaterials(
    templateId: number,
    tx?: TransactionClient,
  ): TemplateMaterialRead[] {
    return this.repository.getMaterials(templateId, tx);
  }

  getMaterialsFor(
    templateIds: number[],
    tx?: TransactionClient,
  ): Map<number, TemplateMaterialRead[]> {
    return this.repository.getMaterialsFor(templateIds, tx);
  }

  getVariantReference(
    variantId: number,
    tx?: TransactionClient,
  ): VariantReference | undefined {
    return this.repository.getVariantReference(variantId, tx);
  }

  replaceForTemplate(
    templateId: number,
    materials: TemplateMaterialInput[],
    tx?: TransactionClient,
  ): void {
    this.repository.replaceForTemplate(templateId, materials, tx);
  }

  deleteForTemplate(templateId: number, tx?: TransactionClient): void {
    this.repository.deleteForTemplate(templateId, tx);
  }
}
