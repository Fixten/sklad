import { Fragment, useState } from "react";
import { generatePath, useNavigate, useParams } from "react-router";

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
import {
  AddSupplyActionButton,
  EditActionButton,
  SuppliesActionButton,
} from "@ui/ActionButtons";
import EntityActions from "@ui/EntityActions";
import Link from "@ui/Link";
import { toastSuccess } from "@ui/Toast";
import Typography from "@ui/Typography";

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
  const title = `Вариант ${variant.name}`;
  const material = materials.getMap().get(variant.material_id);
  const type = material
    ? types.getMap().get(material.material_type_id)
    : undefined;
  const captionItems = [
    material ? (
      <Link
        to={generatePath(pathsRouter.materialItem, {
          id: String(material.id),
        })}
      >
        {material.name}
      </Link>
    ) : undefined,
    type ? (
      <Link
        to={generatePath(pathsRouter.materialType, {
          id: String(type.id),
        })}
      >
        {type.name}
      </Link>
    ) : undefined,
  ].filter(Boolean);
  const caption =
    captionItems.length > 0
      ? captionItems.map((item, index) => (
          <Fragment key={index}>
            {index > 0 ? " · " : undefined}
            {item}
          </Fragment>
        ))
      : undefined;

  if (editing) {
    return (
      <PageLayout title={title} caption={caption} hidden={!!variant.deleted_at}>
        <EditForm entity={variant} onDone={() => setEditingId(undefined)} />
      </PageLayout>
    );
  }

  return (
    <PageLayout
      title={title}
      caption={caption}
      hidden={!!variant.deleted_at}
      actions={
        <div className="flex flex-wrap gap-2" data-testid="page-actions">
          <AddSupplyActionButton
            hidden={!!variant.deleted_at}
            onClick={() => {
              void navigate(
                `${pathsRouter.supply}?variant=${String(variantId)}`,
              );
            }}
          />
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
          ) : undefined}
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
      <Typography variant="caption">
        Единица: {UnitLabels[variant.unit]}
      </Typography>
      <VariantSupplies variantId={variantId} />
    </PageLayout>
  );
}
