import type { ReactNode } from "react";

import type { SupplyModel } from "@/features/Supply/Supply.model";
import { formatUnitCost } from "@/features/Supply/supplyFormRules";
import { UnitShortLabels } from "@/features/units";
import { formatAmount } from "@/lib/amount";
import { formatLocalDate } from "@/lib/date";
import CatalogCard from "@ui/CatalogCard";
import Fact from "@ui/Fact";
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
            <Typography variant="caption" className="text-muted-foreground">
              {contextNames}
            </Typography>
          ) : null}
          <Fact
            label="Количество"
            value={`${String(props.supply.quantity)} ${UnitShortLabels[props.context.unit]}`}
          />
          <Fact
            label="Остаток"
            value={`${String(props.supply.remaining_quantity)} ${UnitShortLabels[props.context.unit]}`}
          />
          <Fact
            label="Цена за единицу"
            value={formatUnitCost(
              props.supply.unit_purchase_cost,
              props.context.unit,
            )}
          />
          {props.showPurchasePrice ? (
            <Fact
              label="Цена закупки, всего"
              value={`${formatAmount(props.supply.purchase_price)} ₽`}
            />
          ) : null}
          {props.context.supplier ? (
            <Fact label="Поставщик" value={props.context.supplier.name} />
          ) : null}
          {props.supply.url ? (
            <ExternalLink
              href={props.supply.url}
              className="type-caption self-start"
            >
              Ссылка
            </ExternalLink>
          ) : null}
          <Fact label="Дата" value={formatLocalDate(props.supply.created_at)} />
        </>
      }
    />
  );
}
