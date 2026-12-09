import Api from "@/api";

import type {
  CreateProductItemBatchDto,
  CreateProductItemDto,
  UpdateProductItemDto,
} from "./ProductItem.model";

export default class ProductItemApi {
  private api = new Api("/api/product/items");
  private batchApi = new Api("/api/product/items/batch");

  getAll = () => {
    return this.api.getAll();
  };

  get = (id: number) => {
    return this.api.get(id);
  };

  update = (dto: UpdateProductItemDto, id: number) => {
    return this.api.patch(dto, id);
  };

  remove = (id: number) => {
    return this.api.remove(id);
  };

  create = (dto: CreateProductItemDto) => {
    return this.api.post(dto);
  };

  createBatch = (dto: CreateProductItemBatchDto) => {
    return this.batchApi.post(dto);
  };
}
