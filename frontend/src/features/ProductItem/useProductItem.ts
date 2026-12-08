import { useFeatureData } from "@/lib/useFeature";

import ProductItemApi from "./ProductItem.api";

const api = new ProductItemApi();

export const productItemQueryKey = ["productItem"];

export default function useProductItemData() {
  return useFeatureData(productItemQueryKey, () => api.getAll());
}
