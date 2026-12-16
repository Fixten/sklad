import { useState } from "react";
import { useParams } from "react-router";

import { ApiError } from "@/api/api-error";
import useMaterialData from "@/features/Material/useMaterial";
import { useProductItem } from "@/features/ProductItem/useProductItem";
import useProductTemplateData from "@/features/ProductTemplate/useProductTemplate";
import useSupplyData from "@/features/Supply/useSupply";
import { UnitShortLabels } from "@/features/units";
import useVariantData from "@/features/Variant/useVariant";
import PageLayout from "@/layout/PageLayout";
import { formatAmount, formatQuantity } from "@/lib/amount";
import { formatLocalDate } from "@/lib/date";
import { EditActionButton } from "@ui/ActionButtons";
import EntityActions from "@ui/EntityActions";
import InlineError from "@ui/InlineError";
import { Spinner } from "@ui/Spinner";
import Typography from "@ui/Typography";

import { supplyLabel } from "../shared/SupplyPicker/labels";
import { unitOriginLabel } from "../shared/unitLabels";

import ProductItemEditForm from "./EditForm";
import Field from "./Field";
import useDeleteProductItem, {
  productItemDeleteCaption,
} from "./useDeleteProductItem";

export default function UnitPage() {
  const { unitId } = useParams();
  const itemId = Number(unitId);
  const detail = useProductItem(itemId);
  const templates = useProductTemplateData();
  const materials = useMaterialData();
  const variants = useVariantData();
  const supplies = useSupplyData({});
  const deleteItem = useDeleteProductItem(
    itemId,
    detail.data?.product_template_id,
  );
  const [editing, setEditing] = useState(false);
  const notFound =
    detail.error instanceof ApiError && detail.error.status === 404;

  if (detail.isLoading) {
    return (
      <PageLayout title="">
        <div className="flex items-center gap-3">
          <Spinner />
          <Typography variant="caption" className="text-muted-foreground">
            Загрузка…
          </Typography>
        </div>
      </PageLayout>
    );
  }

  if (notFound) {
    return <PageLayout title="Запись не найдена" />;
  }

  if (detail.error || !detail.data) {
    return (
      <PageLayout title="">
        <InlineError message="Не удалось загрузить данные" />
      </PageLayout>
    );
  }

  const item = detail.data;
  const template =
    templates.getMap().get(item.product_template_id)?.name ??
    `Изделие #${String(item.product_template_id)}`;
  const variantMap = variants.getMap();
  const materialMap = materials.getMap();
  const supplyMap = new Map(
    supplies.getAllData().map((supply) => [supply.id, supply]),
  );

  if (editing) {
    return (
      <PageLayout title={template}>
        <ProductItemEditForm
          item={item}
          variantMap={variantMap}
          materialMap={materialMap}
          supplies={supplies.getActiveData()}
          onDone={() => setEditing(false)}
        />
      </PageLayout>
    );
  }

  return (
    <PageLayout
      title={template}
      actions={
        <div className="flex flex-wrap gap-2" data-testid="page-actions">
          <EditActionButton onClick={() => setEditing(true)} />
          <EntityActions
            isHidden={false}
            onDelete={deleteItem.remove}
            onRestore={() => undefined}
            deleteBusy={deleteItem.pending}
            deleteCaption={productItemDeleteCaption}
          />
        </div>
      }
    >
      <Field label="Дата создания" value={formatLocalDate(item.created_at)} />
      <Field label="Происхождение" value={unitOriginLabel(item)} />
      <Field label="Статус" value={item.status} />
      <Field
        label="Часы производства"
        value={String(item.actual_production_work_hours)}
      />
      <Field
        label="Дополнительные расходы"
        value={`${formatAmount(item.additional_cost)} ₽`}
      />
      <Field label="Заметки" value={item.notes} />
      <Field label="Изменения" value={item.modifications} />

      <div className="flex flex-col gap-2">
        <Typography variant="caption" className="text-muted-foreground">
          Материалы
        </Typography>
        {item.materials.length === 0 ? (
          <Typography className="text-muted-foreground">
            Материалы не добавлены
          </Typography>
        ) : (
          item.materials.map((row) => {
            const variant = variantMap.get(row.material_variant_id);
            const material = variant
              ? materialMap.get(variant.material_id)
              : undefined;
            const name =
              material && variant
                ? `${material.name} - ${variant.name}`
                : (variant?.name ??
                  `Вариант #${String(row.material_variant_id)}`);

            return (
              <div key={row.id} className="flex flex-col gap-1">
                <div className="flex items-baseline justify-between gap-4">
                  <Typography>{name}</Typography>
                  <Typography variant="data">
                    {`${String(row.actual_quantity)} ${UnitShortLabels[row.unit]}`}
                  </Typography>
                </div>
                {item.is_recorded_existing
                  ? null
                  : row.consumptions.map((consumption) => {
                      const supply = supplyMap.get(consumption.supply_id);
                      const label = supply
                        ? supplyLabel(supply)
                        : `Поставка #${String(consumption.supply_id)}`;
                      const quantity = `${formatQuantity(consumption.consumed_quantity)} ${UnitShortLabels[row.unit]}`;

                      return (
                        <Typography
                          key={consumption.id}
                          variant="caption"
                          className="text-muted-foreground"
                        >
                          {`${label}: ${quantity}`}
                        </Typography>
                      );
                    })}
              </div>
            );
          })
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Typography variant="caption" className="text-muted-foreground">
          Стоимость
        </Typography>
        {!item.is_recorded_existing && item.cost ? (
          <>
            <Typography variant="data">
              {`Стоимость материалов: ${formatAmount(item.cost.material_cost)} ₽`}
            </Typography>
            <Typography variant="data">
              {`Стоимость работы: ${formatAmount(item.cost.labor_cost)} ₽`}
            </Typography>
            <Typography variant="data">
              {`Дополнительные расходы: ${formatAmount(item.cost.additional_cost)} ₽`}
            </Typography>
            <Typography variant="data">
              {`Итого: ${formatAmount(item.cost.total_cost)} ₽`}
            </Typography>
          </>
        ) : (
          <Typography variant="caption" className="text-muted-foreground">
            Стоимость не рассчитана
          </Typography>
        )}
      </div>
    </PageLayout>
  );
}
