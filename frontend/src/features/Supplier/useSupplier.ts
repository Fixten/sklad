import { useQuery } from "@tanstack/react-query";

import { retryApiError } from "@/api/api-error";
import { useApiMutations, useFeatureData } from "@/lib/useFeature";

import SupplierApi from "./Supplier.api";

const api = new SupplierApi();

const queryKey = ["supplier"];

export default function useSupplierData() {
  return useFeatureData(queryKey, () => api.getAll());
}

export type SuppliersData = ReturnType<typeof useSupplierData>;

export function useSupplier(id: number) {
  return useQuery({
    queryKey: [...queryKey, "detail", id],
    queryFn: () => api.get(id),
    retry: retryApiError,
    enabled: Number.isInteger(id) && id > 0,
  });
}

export function useSupplierMutations() {
  return useApiMutations(queryKey, api);
}

export type SupplierMutations = ReturnType<typeof useSupplierMutations>;
