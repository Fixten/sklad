import { createSingleton } from "@/utils/createSingleton.js";

import { ProductItemService } from "./items/productItem.service.js";
import MaterialUsageService from "./materialUsages/materialUsage.service.js";
import RepairDetailsService from "./repairDetails/repairDetails.service.js";
import ReservedDetailsService from "./reservedDetails/reservedDetails.service.js";
import SoldDetailsService from "./soldDetails/soldDetails.service.js";
import ProductItemStatusService from "./status/productItemStatus.service.js";
import TemplateMaterialService from "./templateMaterials/templateMaterial.service.js";
import { ProductTemplateService } from "./templates/productTemplate.service.js";

export class ProductService {
  static getSingleton = createSingleton(
    () =>
      new ProductService(
        ProductTemplateService.getSingleton(),
        TemplateMaterialService.getSingleton(),
        ProductItemService.getSingleton(),
        MaterialUsageService.getSingleton(),
        ProductItemStatusService.getSingleton(),
        SoldDetailsService.getSingleton(),
        RepairDetailsService.getSingleton(),
        ReservedDetailsService.getSingleton(),
      ),
  );

  constructor(
    readonly templates: ProductTemplateService,
    readonly templateMaterials: TemplateMaterialService,
    readonly items: ProductItemService,
    readonly materialUsages: MaterialUsageService,
    readonly status: ProductItemStatusService,
    readonly soldDetails: SoldDetailsService,
    readonly repairDetails: RepairDetailsService,
    readonly reservedDetails: ReservedDetailsService,
  ) {}
}
