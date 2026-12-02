import { useState, type ReactNode } from "react";
import { generatePath, useNavigate, useParams } from "react-router";

import useMaterialData, {
  useMaterialMutations,
} from "@/features/Material/useMaterial";
import useMaterialTypeData from "@/features/MaterialType/useMaterialType";
import PageLayout from "@/layout/PageLayout";
import pathsRouter from "@/router/paths.router";
import { CreateActionButton, EditActionButton } from "@ui/ActionButtons";
import EntityActions from "@ui/EntityActions";
import Link from "@ui/Link";
import { toastSuccess } from "@ui/Toast";
import Typography from "@ui/Typography";

import VariantCards from "../Catalog/VariantCards";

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
  const title = `Материал ${material.name}`;
  let caption: ReactNode | undefined;
  if (type) {
    caption = (
      <Link
        to={generatePath(pathsRouter.materialType, {
          id: String(type.id),
        })}
      >
        {type.name}
      </Link>
    );
  }

  if (editing) {
    return (
      <PageLayout
        title={title}
        caption={caption}
        hidden={!!material.deleted_at}
      >
        <EditForm entity={material} onDone={() => setEditingId(undefined)} />
      </PageLayout>
    );
  }

  return (
    <PageLayout
      title={title}
      caption={caption}
      hidden={!!material.deleted_at}
      actions={
        <div className="flex flex-wrap gap-2" data-testid="page-actions">
          {material.deleted_at ? undefined : (
            <CreateActionButton
              label="Добавить вариант"
              onClick={() => {
                void navigate(
                  `${pathsRouter.materialVariantNew}?materialId=${String(materialId)}`,
                );
              }}
            />
          )}
          <EditActionButton
            deleted={!!material.deleted_at}
            onClick={() => {
              setEditingId(materialId);
            }}
          />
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
      {material.description ? (
        <Typography>{material.description}</Typography>
      ) : undefined}
      <VariantCards query="" showHidden={false} materialId={materialId} />
    </PageLayout>
  );
}
