import { useState } from "react";
import { useNavigate, useParams } from "react-router";

import useSupplierData, {
  useSupplierMutations,
} from "@/features/Supplier/useSupplier";
import PageLayout from "@/layout/PageLayout";
import pathsRouter from "@/router/paths.router";
import { toastError, toastSuccess } from "@ui/Toast";
import Typography from "@ui/Typography";

import { AddSupplyActionButton, EditActionButton } from "@ui/ActionButtons";
import EntityActions from "../EntityActions";

import EditForm from "./EditForm";

export default function SupplierPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const suppliers = useSupplierData();
  const mutations = useSupplierMutations();
  const [editingId, setEditingId] = useState<number>();

  if (suppliers.query.isLoading) {
    return <PageLayout title="" />;
  }

  const supplier = suppliers.getMap().get(Number(id));
  if (!supplier) {
    return <PageLayout title="Запись не найдена" />;
  }

  const supplierId = supplier.id;
  const editing = !supplier.deleted_at && editingId === supplierId;

  if (editing) {
    return (
      <PageLayout title={supplier.name} hidden={!!supplier.deleted_at}>
        <EditForm entity={supplier} onDone={() => setEditingId(undefined)} />
      </PageLayout>
    );
  }

  return (
    <PageLayout
      title={supplier.name}
      hidden={!!supplier.deleted_at}
      actions={
        <div className="flex flex-wrap gap-2" data-testid="page-actions">
          <AddSupplyActionButton
            hidden={!!supplier.deleted_at}
            onClick={() => {
              void navigate(
                `${pathsRouter.supply}?supplier=${String(supplierId)}`,
              );
            }}
          />
          {supplier.deleted_at ? null : (
            <EditActionButton
              onClick={() => {
                setEditingId(supplierId);
              }}
            />
          )}
          <EntityActions
            isHidden={!!supplier.deleted_at}
            onDelete={() => {
              mutations.removeMutation.mutate(supplierId, {
                onSuccess: () => {
                  toastSuccess("Удалено");
                  void navigate(pathsRouter.suppliers);
                },
                onError: () => toastError("Не удалось удалить поставщика"),
              });
            }}
            onRestore={() =>
              mutations.restoreMutation.mutate(supplierId, {
                onSuccess: () => toastSuccess("Восстановлено"),
                onError: () => toastError("Не удалось восстановить поставщика"),
              })
            }
            deleteBusy={mutations.removeMutation.isPending}
            restoreBusy={mutations.restoreMutation.isPending}
          />
        </div>
      }
    >
      {supplier.description ? (
        <Typography>{supplier.description}</Typography>
      ) : null}
      {supplier.contact ? (
        <Typography variant="caption">
          {`Контакт: ${supplier.contact}`}
        </Typography>
      ) : null}
      {supplier.url ? (
        <Typography
          variant="caption"
          tagName="a"
          href={supplier.url}
          target="_blank"
          rel="noreferrer"
          className="text-foreground decoration-primary hover:text-primary underline underline-offset-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          Ссылка
        </Typography>
      ) : null}
    </PageLayout>
  );
}
