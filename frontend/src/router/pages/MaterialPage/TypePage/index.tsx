import { useState } from "react";
import { useNavigate, useParams } from "react-router";

import useMaterialTypeData, {
  useMaterialTypesMutations,
} from "@/features/MaterialType/useMaterialType";
import PageLayout from "@/layout/PageLayout";
import pathsRouter from "@/router/paths.router";
import { Button } from "@ui/Button";
import { toastSuccess } from "@ui/Toast";
import Typography from "@ui/Typography";

import MaterialCards from "../Catalog/MaterialCards";
import EntityActions from "../EntityActions";
import HiddenMessage from "../HiddenMessage";

import EditForm from "./EditForm";

export default function TypePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const types = useMaterialTypeData();
  const mutations = useMaterialTypesMutations();
  const [editingId, setEditingId] = useState<number>();

  if (types.query.isLoading) {
    return <PageLayout title="" />;
  }

  const type = types.getMap().get(Number(id));
  if (!type) {
    return <PageLayout title="Запись не найдена" />;
  }

  const typeId = type.id;
  const editing = editingId === typeId;

  if (editing) {
    return (
      <PageLayout title={type.name}>
        <EditForm entity={type} onDone={() => setEditingId(undefined)} />
      </PageLayout>
    );
  }

  return (
    <PageLayout
      title={type.name}
      actions={
        <div className="flex flex-wrap gap-2" data-testid="page-actions">
          <Button
            variant="outline"
            onClick={() => {
              setEditingId(typeId);
            }}
          >
            {type.deleted_at ? "Переименовать" : "Редактировать"}
          </Button>
          <EntityActions
            isHidden={!!type.deleted_at}
            onDelete={() => {
              mutations.removeMutation.mutate(typeId, {
                onSuccess: () => {
                  toastSuccess("Удалено");
                  void navigate(pathsRouter.material);
                },
              });
            }}
            onRestore={() => mutations.restoreMutation.mutate(typeId)}
            deleteBusy={mutations.removeMutation.isPending}
            restoreBusy={mutations.restoreMutation.isPending}
          />
        </div>
      }
    >
      {type.deleted_at ? <HiddenMessage /> : null}
      {type.description ? <Typography>{type.description}</Typography> : null}
      {type.deleted_at ? null : (
        <Button
          className="self-start"
          onClick={() => {
            void navigate(
              `${pathsRouter.materialItemNew}?typeId=${String(type.id)}`,
            );
          }}
        >
          Добавить материал
        </Button>
      )}
      <MaterialCards query="" showHidden={false} typeId={typeId} />
    </PageLayout>
  );
}
