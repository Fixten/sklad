import Api from "@/api";

import type {
  CreateProductItemBatchDto,
  CreateProductItemDto,
} from "./ProductItem.model";

export default class ProductItemApi {
  private api = new Api("/api/product/items");
  private batchApi = new Api("/api/product/items/batch");

  getAll = () => {
    return this.api.getAll();
  };

  create = (dto: CreateProductItemDto) => {
    return this.api.post(dto);
  };

  createBatch = (dto: CreateProductItemBatchDto) => {
    return this.batchApi.post(dto);
  };
}
