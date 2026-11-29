import { useState } from "react";
import { useNavigate, useParams } from "react-router";

import { isFeatureEnabled } from "@/config/features";
import useMaterialData from "@/features/Material/useMaterial";
import useMaterialTypeData from "@/features/MaterialType/useMaterialType";
import useSupplyData from "@/features/Supply/useSupply";
import { UnitLabels } from "@/features/units";
import useVariantData, {
  useVariantMutations,
} from "@/features/Variant/useVariant";
import PageLayout from "@/layout/PageLayout";
import pathsRouter from "@/router/paths.router";
import { toastSuccess } from "@ui/Toast";
import Typography from "@ui/Typography";

import {
  CreateActionButton,
  EditActionButton,
  SuppliesActionButton,
} from "../ActionButtons";
import EntityActions from "../EntityActions";
import HiddenMessage from "../HiddenMessage";

import EditForm from "./EditForm";
import SupplyRows from "./SupplyRows";

interface VariantSuppliesProps {
  variantId: number;
}

function VariantSupplies(props: VariantSuppliesProps) {
  const supplies = useSupplyData({ material_variant_id: props.variantId });
  return <SupplyRows supplies={supplies.getAllData()} />;
}

export default function VariantPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const variants = useVariantData();
  const materials = useMaterialData();
  const types = useMaterialTypeData();
  const mutations = useVariantMutations();
  const [editingId, setEditingId] = useState<number>();
  const variant = variants.getMap().get(Number(id));

  if (
    variants.query.isLoading ||
    materials.query.isLoading ||
    types.query.isLoading
  ) {
    return <PageLayout title="" />;
  }

  if (!variant) {
    return <PageLayout title="Запись не найдена" />;
  }

  const variantId = variant.id;
  const editing = editingId === variantId;

  if (editing) {
    return (
      <PageLayout title={variant.name}>
        <EditForm entity={variant} onDone={() => setEditingId(undefined)} />
      </PageLayout>
    );
  }

  const material = materials.getMap().get(variant.material_id);
  const type = material
    ? types.getMap().get(material.material_type_id)
    : undefined;
  const context = [material?.name, type?.name].filter(Boolean).join(" · ");

  return (
    <PageLayout
      title={variant.name}
      actions={
        <div className="flex flex-wrap gap-2" data-testid="page-actions">
          {isFeatureEnabled("supply") ? (
            <>
              {variant.deleted_at ? null : (
                <CreateActionButton
                  label="Добавить поставку"
                  onClick={() => {
                    void navigate(
                      `${pathsRouter.supply}?variant=${String(variantId)}`,
                    );
                  }}
                />
              )}
            </>
          ) : null}
          <EditActionButton
            deleted={!!variant.deleted_at}
            onClick={() => setEditingId(variantId)}
          />
          {isFeatureEnabled("supply") ? (
            <SuppliesActionButton
              onClick={() => {
                void navigate(
                  `${pathsRouter.supplies}?variant=${String(variantId)}`,
                );
              }}
            />
          ) : null}
          <EntityActions
            isHidden={!!variant.deleted_at}
            onDelete={() => {
              mutations.removeMutation.mutate(variantId, {
                onSuccess: () => {
                  toastSuccess("Удалено");
                  void navigate(pathsRouter.material);
                },
              });
            }}
            onRestore={() => mutations.restoreMutation.mutate(variantId)}
            deleteBusy={mutations.removeMutation.isPending}
            restoreBusy={mutations.restoreMutation.isPending}
          />
        </div>
      }
    >
      {variant.deleted_at ? <HiddenMessage /> : null}
      <Typography variant="caption">
        Единица: {UnitLabels[variant.unit]}
      </Typography>
      {context ? <Typography variant="caption">{context}</Typography> : null}
      <VariantSupplies variantId={variantId} />
    </PageLayout>
  );
}
