import Api from "@/api";

export default class ProductItemApi {
  private api = new Api("/api/product/items");

  getAll = () => {
    return this.api.getAll();
  };
}
