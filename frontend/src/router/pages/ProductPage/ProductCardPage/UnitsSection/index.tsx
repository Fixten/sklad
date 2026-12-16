import { generatePath } from "react-router";

import type { ProductItemModel } from "@/features/ProductItem/ProductItem.model";
import { formatAmount } from "@/lib/amount";
import { formatLocalDate } from "@/lib/date";
import pathsRouter from "@/router/paths.router";
import Link from "@ui/Link";
import { Separator } from "@ui/Separator";
import Typography from "@ui/Typography";

import { unitOriginLabel } from "../../shared/unitLabels";

interface Props {
  units: ProductItemModel[];
}

export default function UnitsSection(props: Props) {
  return (
    <section className="flex flex-col gap-2" data-testid="product-units">
      <Typography variant="caption" className="text-muted-foreground">
        Экземпляры
      </Typography>
      {props.units.length === 0 ? (
        <Typography className="text-muted-foreground">
          Экземпляров пока нет
        </Typography>
      ) : (
        props.units.map((unit, index) => (
          <div key={unit.id} data-testid="unit-row" className="flex flex-col">
            {index > 0 ? <Separator className="mb-2" /> : null}
            <Link
              to={generatePath(pathsRouter.productUnit, {
                unitId: String(unit.id),
              })}
              unstyled
              className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <Typography variant="data" data-testid="unit-date">
                {formatLocalDate(unit.created_at)}
              </Typography>
              <Typography variant="caption" className="text-muted-foreground">
                {unitOriginLabel(unit)}
              </Typography>
              <Typography variant="caption">{unit.status}</Typography>
              {unit.cost ? (
                <Typography variant="data">
                  {formatAmount(unit.cost.total_cost)} ₽
                </Typography>
              ) : null}
            </Link>
          </div>
        ))
      )}
    </section>
  );
}
