import { Fragment, useEffect, useState } from "react";
import {
  generatePath,
  useLocation,
  useNavigate,
  useParams,
} from "react-router";

import { ApiError } from "@/api/api-error";
import { isFeatureEnabled } from "@/config/features";
import useMaterialData from "@/features/Material/useMaterial";
import useMaterialTypeData from "@/features/MaterialType/useMaterialType";
import useSupplyData from "@/features/Supply/useSupply";
import { UnitLabels } from "@/features/units";
import useVariantData, {
  useVariantMutations,
  useVariantPhotoMutations,
} from "@/features/Variant/useVariant";
import type { VariantPhotoRetry } from "@/features/Variant/Variant.model";
import PageLayout from "@/layout/PageLayout";
import pathsRouter from "@/router/paths.router";
import {
  AddSupplyActionButton,
  EditActionButton,
  SuppliesActionButton,
} from "@ui/ActionButtons";
import { Button } from "@ui/Button";
import EntityActions from "@ui/EntityActions";
import InlineError from "@ui/InlineError";
import Link from "@ui/Link";
import { toastSuccess } from "@ui/Toast";
import Typography from "@ui/Typography";
import VariantPhoto from "@ui/VariantPhoto";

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
  const location = useLocation();
  const variants = useVariantData();
  const materials = useMaterialData();
  const types = useMaterialTypeData();
  const mutations = useVariantMutations();
  const photoMutations = useVariantPhotoMutations();
  const [editingId, setEditingId] = useState<number>();
  const [retryFailure, setRetryFailure] = useState<VariantPhotoRetry>();
  const retry = (location.state as { photoRetry?: VariantPhotoRetry } | null)
    ?.photoRetry;
  const variant = variants.getMap().get(Number(id));
  const retryMessage =
    retryFailure && retry?.file === retryFailure.file
      ? retryFailure.message
      : retry?.message;

  useEffect(() => {
    if (retry && variant?.has_photo) {
      void navigate(location.pathname, { replace: true, state: null });
    }
  }, [retry, variant?.has_photo, location.pathname, navigate]);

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
      {retry ? (
        <div className="flex flex-col items-start gap-3">
          <InlineError message={retryMessage} />
          <Button
            type="button"
            pending={photoMutations.setPhoto.isPending}
            pendingLabel="Загружаем"
            onClick={() => {
              photoMutations.setPhoto.mutate(
                { id: variantId, file: retry.file },
                {
                  onSuccess: () => {
                    setRetryFailure(undefined);
                    void navigate(location.pathname, {
                      replace: true,
                      state: null,
                    });
                  },
                  onError: (error) => {
                    setRetryFailure({
                      file: retry.file,
                      message:
                        error instanceof ApiError
                          ? error.message
                          : "Не удалось загрузить фото",
                    });
                  },
                },
              );
            }}
          >
            Повторить загрузку фото
          </Button>
        </div>
      ) : null}
      <div className="flex flex-col gap-2">
        <VariantPhoto
          variantId={variantId}
          hasPhoto={variant.has_photo}
          className="size-40 object-cover"
        />
        <Typography variant="caption">
          Единица: {UnitLabels[variant.unit]}
        </Typography>
      </div>
      <VariantSupplies variantId={variantId} />
    </PageLayout>
  );
}
