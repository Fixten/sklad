import type { ReactNode } from "react";

import type { SupplyModel } from "@/features/Supply/Supply.model";
import { formatUnitCost } from "@/features/Supply/supplyFormRules";
import { UnitShortLabels } from "@/features/units";
import { formatAmount } from "@/lib/amount";
import { formatLocalDate } from "@/lib/date";
import CatalogCard from "@/router/pages/MaterialPage/Catalog/CatalogCard";
import { ExternalLink } from "@ui/Link";
import Typography from "@ui/Typography";

import type { SupplyContext } from "../useSuppliesView";

interface Props {
  supply: SupplyModel;
  context: SupplyContext;
  to?: string;
  showPurchasePrice?: boolean;
  actions?: ReactNode;
}

export default function SupplyCard(props: Props) {
  const contextNames = [
    props.context.type?.name,
    props.context.material?.name,
    props.context.variant?.name,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <CatalogCard
      title={props.context.variant?.name ?? "Поставка"}
      to={props.to}
      description={props.supply.description ?? ""}
      actions={props.actions}
      hidden={!!props.supply.deleted_at}
      content={
        <>
          {contextNames ? (
            <Typography variant="caption">{contextNames}</Typography>
          ) : null}
          <Typography variant="caption">
            {`Количество: ${String(props.supply.quantity)} ${UnitShortLabels[props.context.unit]} · Остаток: ${String(props.supply.remaining_quantity)} ${UnitShortLabels[props.context.unit]}`}
          </Typography>
          <Typography variant="caption">
            {`Цена за единицу: ${formatUnitCost(props.supply.unit_purchase_cost, props.context.unit)}`}
          </Typography>
          {props.showPurchasePrice ? (
            <Typography variant="caption">
              {`Цена закупки, всего: ${formatAmount(props.supply.purchase_price)} ₽`}
            </Typography>
          ) : null}
          {props.context.supplier ? (
            <Typography variant="caption">
              {`Поставщик: ${props.context.supplier.name}`}
            </Typography>
          ) : null}
          {props.supply.url ? (
            <ExternalLink href={props.supply.url} className="type-caption">
              Ссылка
            </ExternalLink>
          ) : null}
          <Typography variant="caption">
            {`Дата: ${formatLocalDate(props.supply.created_at)}`}
          </Typography>
        </>
      }
    />
  );
}
