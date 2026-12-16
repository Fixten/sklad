import { useNavigate } from "react-router";

import { isFeatureEnabled } from "@/config/features";
import type { MaterialModel } from "@/features/Material/Material.model";
import type { MaterialTypeModel } from "@/features/MaterialType/MaterialType.model";
import { UnitShortLabels } from "@/features/units";
import type { VariantModel } from "@/features/Variant/Variant.model";
import { formatLocalDate } from "@/lib/date";
import { AddSupplyActionButton, SuppliesActionButton } from "@ui/ActionButtons";
import Fact from "@ui/Fact";
import Typography from "@ui/Typography";
import VariantPhoto from "@ui/VariantPhoto";

interface Props {
  variant: VariantModel;
  material?: MaterialModel;
  type?: MaterialTypeModel;
  stock: number;
  lastSupply?: string;
  supplyTo: string;
  suppliesTo: string;
  hidden?: boolean;
}

export default function VariantCardContent(props: Props) {
  const navigate = useNavigate();
  const context = [props.material?.name, props.type?.name]
    .filter(Boolean)
    .join(" · ");
  const stock = Math.round(props.stock * 1000) / 1000;

  return (
    <>
      <div className="flex items-start gap-3">
        <VariantPhoto
          variantId={props.variant.id}
          hasPhoto={props.variant.has_photo}
          className="size-16 object-cover"
        />
        <div className="flex flex-col gap-2">
          {context ? (
            <Typography variant="caption" className="text-muted-foreground">
              {context}
            </Typography>
          ) : null}
          <Fact
            label="Остаток"
            value={`${String(stock)} ${UnitShortLabels[props.variant.unit]}`}
          />
          {props.lastSupply ? (
            <Fact
              label="Последняя поставка"
              value={formatLocalDate(props.lastSupply)}
            />
          ) : null}
        </div>
      </div>
      {isFeatureEnabled("supply") ? (
        <div className="flex items-center gap-2 self-start">
          <AddSupplyActionButton
            hidden={props.hidden}
            onClick={() => {
              void navigate(props.supplyTo);
            }}
          />
          <SuppliesActionButton
            onClick={() => {
              void navigate(props.suppliesTo);
            }}
          />
        </div>
      ) : null}
    </>
  );
}
