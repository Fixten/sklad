import { useQuery, useQueryClient } from "@tanstack/react-query";

import { retryApiError } from "@/api/api-error";
import {
  useApiMutations,
  useFeatureData,
  useFeatureMutation,
} from "@/lib/useFeature";

import VariantApi from "./Variant.api";

const api = new VariantApi();

const queryKey = ["material-variant"];

export default function useVariantData() {
  return useFeatureData(queryKey, () => api.getAll({ hidden: "true" }));
}
export type VariantsData = ReturnType<typeof useVariantData>;

export function useVariantMutations() {
  return useApiMutations(queryKey, api);
}

export function useVariantPhoto(id: number, enabled = true) {
  return useQuery({
    queryKey: [...queryKey, id, "photo"],
    queryFn: () => api.getPhoto(id),
    enabled,
    retry: retryApiError,
  });
}

export function useVariantPhotoMutations() {
  const queryClient = useQueryClient();

  return {
    setPhoto: useFeatureMutation(
      queryKey,
      (input: { id: number; file: Blob }) => api.putPhoto(input.id, input.file),
      queryClient,
    ),
    removePhoto: useFeatureMutation(
      queryKey,
      (id: number) => api.deletePhoto(id),
      queryClient,
    ),
  };
}
