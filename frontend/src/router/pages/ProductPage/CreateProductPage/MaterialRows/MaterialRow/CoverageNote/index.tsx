import { formatAmount } from "@/lib/amount";
import Typography from "@ui/Typography";

import type { SupplyAllocationRow } from "../../../productItemForm";

interface Props {
  allocation?: SupplyAllocationRow;
  unit?: string;
}

export default function CoverageNote(props: Props) {
  if (!props.allocation || props.allocation.needed <= 0) return undefined;
  const unit = props.unit ? ` ${props.unit}` : "";
  const needed = formatAmount(props.allocation.needed);

  if (props.allocation.shortfall > 1e-9) {
    const shortfall = formatAmount(props.allocation.shortfall);
    const covered = formatAmount(props.allocation.covered);
    return (
      <Typography variant="caption" className="text-destructive">
        {`Не хватает ${shortfall}${unit} — выбрано на ${covered} из ${needed}${unit}`}
      </Typography>
    );
  }

  return (
    <Typography variant="caption" className="text-muted-foreground">
      {`Нужно ${needed}${unit} — хватит`}
    </Typography>
  );
}
