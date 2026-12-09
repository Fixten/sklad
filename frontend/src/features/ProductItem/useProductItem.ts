import { useQueryClient } from "@tanstack/react-query";

import { useFeatureData, useFeatureMutation } from "@/lib/useFeature";

import ProductItemApi from "./ProductItem.api";
import type {
  CreateProductItemBatchDto,
  CreateProductItemDto,
} from "./ProductItem.model";

const api = new ProductItemApi();

export const productItemQueryKey = ["productItem"];

export default function useProductItemData() {
  return useFeatureData(productItemQueryKey, () => api.getAll());
}

export function useProductItemMutations() {
  const queryClient = useQueryClient();

  return {
    createMutation: useFeatureMutation(
      productItemQueryKey,
      (dto: CreateProductItemDto) => api.create(dto),
      queryClient,
    ),
    createBatchMutation: useFeatureMutation(
      productItemQueryKey,
      (dto: CreateProductItemBatchDto) => api.createBatch(dto),
      queryClient,
    ),
  };
}
