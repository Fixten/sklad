import type { SupplyModel } from "@/features/Supply/Supply.model";
import { UnitShortLabels } from "@/features/units";
import { formatQuantity } from "@/lib/amount";
import { ChevronDown, ChevronUp, Trash2 } from "@ui/Icon";
import IconButton from "@ui/IconButton";
import Typography from "@ui/Typography";

import { supplyLabel, priceLabel } from "../labels";

interface Props {
  id: string;
  supply?: SupplyModel;
  index: number;
  total: number;
  take?: number;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove: () => void;
}

export default function SelectedSupply(props: Props) {
  const label = props.supply
    ? supplyLabel(props.supply)
    : `Поставка #${props.id}`;
  const takeLabel =
    props.supply && props.take !== undefined
      ? ` — спишется ${formatQuantity(props.take)} из ${formatQuantity(props.supply.remaining_quantity)} ${UnitShortLabels[props.supply.unit]} · ${priceLabel(props.supply)}`
      : "";
  const position = props.index + 1;

  return (
    <div className="flex items-center gap-2">
      <Typography variant="caption" className="flex-1">
        {`${String(position)}. ${label}${takeLabel}`}
      </Typography>
      {props.index > 0 ? (
        <IconButton
          variant="ghost"
          aria-label={`Переместить поставку ${String(position)} выше`}
          onClick={props.onMoveUp}
        >
          <ChevronUp aria-hidden="true" />
        </IconButton>
      ) : null}
      {props.index < props.total - 1 ? (
        <IconButton
          variant="ghost"
          aria-label={`Переместить поставку ${String(position)} ниже`}
          onClick={props.onMoveDown}
        >
          <ChevronDown aria-hidden="true" />
        </IconButton>
      ) : null}
      <IconButton
        variant="ghost"
        aria-label={`Убрать поставку ${String(position)}`}
        onClick={props.onRemove}
      >
        <Trash2 aria-hidden="true" />
      </IconButton>
    </div>
  );
}
