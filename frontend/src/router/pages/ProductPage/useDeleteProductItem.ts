import { useNavigate } from "react-router";

import { useProductItemMutations } from "@/features/ProductItem/useProductItem";
import pathsRouter from "@/router/paths.router";
import { toastError } from "@ui/Toast";

export const productItemDeleteCaption =
  "Запись удаляется навсегда. Используйте удаление только для изделий, внесённых по ошибке.";

export default function useDeleteProductItem(id: number) {
  const navigate = useNavigate();
  const { removeMutation } = useProductItemMutations();

  async function remove() {
    try {
      await removeMutation.mutateAsync(id);
      void navigate(pathsRouter.products);
    } catch {
      toastError("Не удалось удалить изделие");
    }
  }

  return { remove, pending: removeMutation.isPending };
}
