import { useState } from "react";
import { useNavigate, useParams } from "react-router";

import { ApiError } from "@/api/api-error";
import {
  useSupplier,
  useSupplierMutations,
} from "@/features/Supplier/useSupplier";
import PageLayout from "@/layout/PageLayout";
import pathsRouter from "@/router/paths.router";
import { AddSupplyActionButton, EditActionButton } from "@ui/ActionButtons";
import EntityActions from "@ui/EntityActions";
import { ExternalLink } from "@ui/Link";
import { toastError, toastSuccess } from "@ui/Toast";
import Typography from "@ui/Typography";

import EditForm from "./EditForm";

export default function SupplierPage() {
  const { id } = useParams();
  const supplierId = Number(id);
  const validId = Number.isInteger(supplierId) && supplierId > 0;
  const navigate = useNavigate();
  const supplier = useSupplier(supplierId);
  const mutations = useSupplierMutations();
  const [editingId, setEditingId] = useState<number>();
  const [deletePendingOutcome, setDeletePendingOutcome] = useState(false);

  if (!supplier.isLoading && (supplier.error || !supplier.data)) {
    const notFound =
      !validId ||
      (supplier.error instanceof ApiError && supplier.error.status === 404);
    if (deletePendingOutcome && notFound) {
      return <PageLayout title="" />;
    }

    return (
      <PageLayout
        title={
          notFound ? "Запись не найдена" : "Не удалось загрузить поставщика"
        }
      />
    );
  }

  if (supplier.isLoading || !supplier.data) {
    return <PageLayout title="" />;
  }

  const currentSupplier = supplier.data;

  const editing =
    !currentSupplier.deleted_at && editingId === currentSupplier.id;

  function handleAddSupply() {
    void navigate(
      `${pathsRouter.supply}?supplier=${String(currentSupplier.id)}`,
    );
  }

  function handleEdit() {
    setEditingId(currentSupplier.id);
  }

  function handleDelete() {
    mutations.removeMutation.mutate(currentSupplier.id, {
      onSuccess: () => {
        toastSuccess("Удалено");
        setDeletePendingOutcome(true);
        void supplier.refetch().then((result) => {
          if (result.error instanceof ApiError && result.error.status === 404) {
            void navigate(pathsRouter.suppliers);
            return;
          }
          setDeletePendingOutcome(false);
        });
      },
      onError: () => toastError("Не удалось удалить поставщика"),
    });
  }

  function handleRestore() {
    mutations.restoreMutation.mutate(currentSupplier.id, {
      onSuccess: () => toastSuccess("Восстановлено"),
      onError: () => toastError("Не удалось восстановить поставщика"),
    });
  }

  if (editing) {
    return (
      <PageLayout
        title={currentSupplier.name}
        hidden={!!currentSupplier.deleted_at}
      >
        <EditForm
          entity={currentSupplier}
          onDone={() => setEditingId(undefined)}
        />
      </PageLayout>
    );
  }

  return (
    <PageLayout
      title={currentSupplier.name}
      hidden={!!currentSupplier.deleted_at}
      actions={
        <div className="flex flex-wrap gap-2" data-testid="page-actions">
          <AddSupplyActionButton
            hidden={!!currentSupplier.deleted_at}
            onClick={handleAddSupply}
          />
          {currentSupplier.deleted_at ? null : (
            <EditActionButton onClick={handleEdit} />
          )}
          <EntityActions
            isHidden={!!currentSupplier.deleted_at}
            onDelete={handleDelete}
            onRestore={handleRestore}
            deleteBusy={mutations.removeMutation.isPending}
            restoreBusy={mutations.restoreMutation.isPending}
          />
        </div>
      }
    >
      {currentSupplier.description ? (
        <Typography>{currentSupplier.description}</Typography>
      ) : null}
      {currentSupplier.contact ? (
        <Typography variant="caption">
          {`Контакт: ${currentSupplier.contact}`}
        </Typography>
      ) : null}
      {currentSupplier.url ? (
        <ExternalLink href={currentSupplier.url} className="type-caption">
          Ссылка
        </ExternalLink>
      ) : null}
    </PageLayout>
  );
}
