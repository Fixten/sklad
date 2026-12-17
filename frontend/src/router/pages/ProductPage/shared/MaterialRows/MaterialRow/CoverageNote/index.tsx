import { formatQuantity } from "@/lib/amount";
import Typography from "@ui/Typography";

import type { SupplyAllocationRow } from "../../../allocation";

interface Props {
  allocation?: SupplyAllocationRow;
  unit?: string;
}

export default function CoverageNote(props: Props) {
  if (!props.allocation || props.allocation.needed <= 0) return undefined;
  const unit = props.unit ? ` ${props.unit}` : "";
  const needed = formatQuantity(props.allocation.needed);

  if (props.allocation.shortfall > 1e-9) {
    const shortfall = formatQuantity(props.allocation.shortfall);
    const covered = formatQuantity(props.allocation.covered);
    return (
      <Typography
        variant="caption"
        className="bg-destructive text-destructive-foreground w-fit max-w-full px-2 py-1"
      >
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
