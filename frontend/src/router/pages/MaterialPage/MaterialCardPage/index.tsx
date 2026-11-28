import { useState } from "react";
import { useNavigate, useParams } from "react-router";

import useMaterialData, {
  useMaterialMutations,
} from "@/features/Material/useMaterial";
import useMaterialTypeData from "@/features/MaterialType/useMaterialType";
import PageLayout from "@/layout/PageLayout";
import pathsRouter from "@/router/paths.router";
import { Button } from "@ui/Button";
import { toastSuccess } from "@ui/Toast";
import Typography from "@ui/Typography";

import VariantCards from "../Catalog/VariantCards";
import EntityActions from "../EntityActions";
import HiddenMessage from "../HiddenMessage";

import EditForm from "./EditForm";

export default function MaterialCardPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const materials = useMaterialData();
  const types = useMaterialTypeData();
  const mutations = useMaterialMutations();
  const [editingId, setEditingId] = useState<number>();

  if (materials.query.isLoading || types.query.isLoading) {
    return <PageLayout title="" />;
  }

  const material = materials.getMap().get(Number(id));
  if (!material) {
    return <PageLayout title="Запись не найдена" />;
  }
  const materialId = material.id;
  const type = types.getMap().get(material.material_type_id);
  const editing = editingId === materialId;

  if (editing) {
    return (
      <PageLayout title={material.name}>
        <EditForm entity={material} onDone={() => setEditingId(undefined)} />
      </PageLayout>
    );
  }

  return (
    <PageLayout
      title={material.name}
      actions={
        <div className="flex flex-wrap gap-2" data-testid="page-actions">
          <Button
            variant="outline"
            onClick={() => {
              setEditingId(materialId);
            }}
          >
            {material.deleted_at ? "Переименовать" : "Редактировать"}
          </Button>
          <EntityActions
            isHidden={!!material.deleted_at}
            onDelete={() => {
              mutations.removeMutation.mutate(materialId, {
                onSuccess: () => {
                  toastSuccess("Удалено");
                  void navigate(pathsRouter.material);
                },
              });
            }}
            onRestore={() => mutations.restoreMutation.mutate(materialId)}
            deleteBusy={mutations.removeMutation.isPending}
            restoreBusy={mutations.restoreMutation.isPending}
          />
        </div>
      }
    >
      {material.deleted_at ? <HiddenMessage /> : null}
      {material.description ? (
        <Typography>{material.description}</Typography>
      ) : null}
      {type ? <Typography variant="caption">{type.name}</Typography> : null}
      {material.deleted_at ? null : (
        <Button
          className="self-start"
          onClick={() => {
            void navigate(
              `${pathsRouter.materialVariantNew}?materialId=${String(materialId)}`,
            );
          }}
        >
          Добавить вариант
        </Button>
      )}
      <VariantCards query="" showHidden={false} materialId={materialId} />
    </PageLayout>
  );
}
