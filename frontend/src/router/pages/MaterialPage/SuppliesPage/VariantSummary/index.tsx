import { UnitShortLabels } from "@/features/units";
import type { VariantModel } from "@/features/Variant/Variant.model";
import pathsRouter from "@/router/paths.router";
import Fact from "@ui/Fact";
import Link from "@ui/Link";

interface Props {
  variant: VariantModel;
  stock: number;
}

export default function VariantSummary(props: Props) {
  return (
    <>
      <Link to={pathsRouter.supplies}>Все поставки</Link>
      <Fact
        label="Остаток"
        value={`${String(Math.round(props.stock * 1000) / 1000)} ${UnitShortLabels[props.variant.unit]}`}
      />
    </>
  );
}
