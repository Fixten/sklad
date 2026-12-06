import Api from "@/api";

import type {
  VariantDTO,
  VariantListQuery,
  VariantPatchDTO,
} from "./Variant.model";

export default class VariantApi {
  private api = new Api("/api/material-variant");
  private photos = new Api("/api/material-variant/photo/{id}");

  get = (id: number) => {
    return this.api.get(id);
  };

  getAll = (params?: VariantListQuery) => {
    return this.api.getAll(params);
  };

  create = (value: VariantDTO) => {
    return this.api.post(value);
  };

  update = ({ dto, id }: { dto: VariantPatchDTO; id: number }) => {
    return this.api.patch(dto, id);
  };

  remove = (variantId: number) => {
    return this.api.remove(variantId);
  };

  restore = (variantId: number) => {
    return this.api.restore(variantId);
  };

  getPhoto = (variantId: number) => {
    return this.photos.getRaw(variantId);
  };

  putPhoto = (variantId: number, file: Blob) => {
    return this.photos.put(file, file.type, variantId);
  };

  deletePhoto = (variantId: number) => {
    return this.photos.remove(variantId);
  };
}
