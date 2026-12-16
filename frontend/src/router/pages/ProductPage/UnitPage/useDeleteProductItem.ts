import { generatePath, useNavigate } from "react-router";

import { useProductItemMutations } from "@/features/ProductItem/useProductItem";
import pathsRouter from "@/router/paths.router";
import { toastError } from "@ui/Toast";

export const productItemDeleteCaption =
  "Запись удаляется навсегда. Используйте удаление только для экземпляров, внесённых по ошибке.";

export default function useDeleteProductItem(
  id: number,
  productTemplateId?: number,
) {
  const navigate = useNavigate();
  const { removeMutation } = useProductItemMutations();

  async function remove() {
    try {
      await removeMutation.mutateAsync(id);
      void navigate(
        productTemplateId === undefined
          ? pathsRouter.products
          : generatePath(pathsRouter.product, {
              id: String(productTemplateId),
            }),
      );
    } catch {
      toastError("Не удалось удалить экземпляр");
    }
  }

  return { remove, pending: removeMutation.isPending };
}
