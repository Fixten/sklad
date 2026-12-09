import { useQuery, useQueryClient } from "@tanstack/react-query";

import { retryApiError } from "@/api/api-error";
import { useFeatureData, useFeatureMutation } from "@/lib/useFeature";

import ProductItemApi from "./ProductItem.api";
import type {
  CreateProductItemBatchDto,
  CreateProductItemDto,
  UpdateProductItemDto,
} from "./ProductItem.model";

const api = new ProductItemApi();

export const productItemQueryKey = ["productItem"];

export default function useProductItemData() {
  return useFeatureData(productItemQueryKey, () => api.getAll());
}

export function useProductItem(id: number) {
  return useQuery({
    queryKey: [...productItemQueryKey, "detail", id],
    queryFn: () => api.get(id),
    retry: retryApiError,
    enabled: Number.isInteger(id) && id > 0,
  });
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
    updateMutation: useFeatureMutation(
      productItemQueryKey,
      ({ dto, id }: { dto: UpdateProductItemDto; id: number }) =>
        api.update(dto, id),
      queryClient,
    ),
    removeMutation: useFeatureMutation(
      productItemQueryKey,
      (id: number) => api.remove(id),
      queryClient,
    ),
  };
}
