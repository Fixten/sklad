import { useState } from "react";
import { useNavigate, useParams } from "react-router";

import { ApiError } from "@/api/api-error";
import useMaterialData from "@/features/Material/useMaterial";
import useMaterialTypeData from "@/features/MaterialType/useMaterialType";
import useSupplierData from "@/features/Supplier/useSupplier";
import type { SupplyModel } from "@/features/Supply/Supply.model";
import { formatUnitCost } from "@/features/Supply/supplyFormRules";
import { useSupply, useSupplyMutations } from "@/features/Supply/useSupply";
import { UnitShortLabels } from "@/features/units";
import useVariantData from "@/features/Variant/useVariant";
import PageLayout from "@/layout/PageLayout";
import { formatAmount } from "@/lib/amount";
import { formatLocalDate } from "@/lib/date";
import { resolveSupplyContext } from "@/router/pages/MaterialPage/SuppliesPage/supplyContext";
import pathsRouter from "@/router/paths.router";
import { EditActionButton } from "@ui/ActionButtons";
import EntityActions from "@ui/EntityActions";
import { ExternalLink } from "@ui/Link";
import { toastError, toastSuccess } from "@ui/Toast";
import Typography from "@ui/Typography";

import SupplyEditForm from "./SupplyEditForm";

export default function SupplyCardPage() {
  const { supplyId } = useParams();
  const id = Number(supplyId);
  const validId = Number.isInteger(id) && id > 0;
  const navigate = useNavigate();
  const supply = useSupply(id);
  const suppliers = useSupplierData();
  const variants = useVariantData();
  const materials = useMaterialData();
  const types = useMaterialTypeData();
  const mutations = useSupplyMutations();
  const [editingId, setEditingId] = useState<number>();
  const [movedVariantId, setMovedVariantId] = useState<number>();
  const [deletePendingOutcome, setDeletePendingOutcome] = useState(false);

  if (!supply.isLoading && (supply.error || !supply.data)) {
    const notFound =
      !validId ||
      (supply.error instanceof ApiError && supply.error.status === 404);
    if (deletePendingOutcome && notFound) {
      return <PageLayout title="" />;
    }

    return (
      <PageLayout
        title={
          notFound ? "Поставка не найдена" : "Не удалось загрузить поставку"
        }
      />
    );
  }

  if (supply.isLoading || !supply.data) {
    return <PageLayout title="" />;
  }

  const currentSupply = supply.data;
  const requiresSupplier =
    currentSupply.supplier_id !== null &&
    currentSupply.supplier_id !== undefined;

  if (
    variants.query.error ||
    materials.query.error ||
    types.query.error ||
    (requiresSupplier && suppliers.query.error)
  ) {
    return <PageLayout title="Не удалось загрузить поставку" />;
  }

  if (
    variants.query.isLoading ||
    materials.query.isLoading ||
    types.query.isLoading ||
    (requiresSupplier && suppliers.query.isLoading)
  ) {
    return <PageLayout title="" />;
  }

  const supplierMap = suppliers.getMap();
  const variantMap = variants.getMap();
  const context = resolveSupplyContext(currentSupply, {
    variants: variantMap,
    materials: materials.getMap(),
    types: types.getMap(),
    suppliers: supplierMap,
  });
  const title = context.variant
    ? `Поставка ${context.variant.name}`
    : "Поставка";
  const currentVariantId = currentSupply.material_variant_id;
  const editing = !currentSupply.deleted_at && editingId === currentSupply.id;
  const movedVariant =
    movedVariantId === undefined ? undefined : variantMap.get(movedVariantId);
  const contextNames = [
    context.type?.name,
    context.material?.name,
    context.variant?.name,
  ]
    .filter(Boolean)
    .join(" · ");

  function onDone(updated: SupplyModel) {
    setMovedVariantId(
      updated.material_variant_id === currentVariantId
        ? undefined
        : updated.material_variant_id,
    );
    setEditingId(undefined);
    toastSuccess("Поставка сохранена");
  }

  if (editing) {
    return (
      <PageLayout title={title} hidden={!!currentSupply.deleted_at}>
        <SupplyEditForm
          supply={currentSupply}
          context={context}
          onDone={onDone}
        />
      </PageLayout>
    );
  }

  return (
    <PageLayout
      title={title}
      hidden={!!currentSupply.deleted_at}
      actions={
        <div className="flex flex-wrap gap-2" data-testid="page-actions">
          {currentSupply.deleted_at ? null : (
            <EditActionButton
              onClick={() => {
                setMovedVariantId(undefined);
                setEditingId(currentSupply.id);
              }}
            />
          )}
          <EntityActions
            isHidden={!!currentSupply.deleted_at}
            onDelete={() => {
              mutations.removeMutation.mutate(currentSupply.id, {
                onSuccess: () => {
                  toastSuccess("Удалено");
                  setDeletePendingOutcome(true);
                  void supply.refetch().then((result) => {
                    if (
                      result.error instanceof ApiError &&
                      result.error.status === 404
                    ) {
                      void navigate(pathsRouter.supplies);
                      return;
                    }
                    setDeletePendingOutcome(false);
                  });
                },
              });
            }}
            onRestore={() =>
              mutations.restoreMutation.mutate(currentSupply.id, {
                onSuccess: () => toastSuccess("Восстановлено"),
                onError: () => toastError("Не удалось восстановить поставку"),
              })
            }
            deleteBusy={mutations.removeMutation.isPending}
            restoreBusy={mutations.restoreMutation.isPending}
          />
        </div>
      }
    >
      {movedVariant ? (
        <Typography>
          {`Поставка перенесена в «${movedVariant.name}»`}
        </Typography>
      ) : null}
      {currentSupply.description ? (
        <Typography>{currentSupply.description}</Typography>
      ) : null}
      <div className="flex flex-col gap-2">
        {contextNames ? (
          <Typography variant="caption">{contextNames}</Typography>
        ) : null}
        <Typography variant="caption">
          {`Количество: ${String(currentSupply.quantity)} ${UnitShortLabels[context.unit]} · Остаток: ${String(currentSupply.remaining_quantity)} ${UnitShortLabels[context.unit]}`}
        </Typography>
        <Typography variant="caption">
          {`Цена за единицу: ${formatUnitCost(currentSupply.unit_purchase_cost, context.unit)}`}
        </Typography>
        <Typography variant="caption">
          {`Цена закупки, всего: ${formatAmount(currentSupply.purchase_price)} ₽`}
        </Typography>
        {context.supplier ? (
          <Typography variant="caption">
            {`Поставщик: ${context.supplier.name}`}
          </Typography>
        ) : null}
        {currentSupply.url ? (
          <ExternalLink href={currentSupply.url} className="type-caption">
            Ссылка
          </ExternalLink>
        ) : null}
        <Typography variant="caption">
          {`Дата: ${formatLocalDate(currentSupply.created_at)}`}
        </Typography>
      </div>
    </PageLayout>
  );
}
