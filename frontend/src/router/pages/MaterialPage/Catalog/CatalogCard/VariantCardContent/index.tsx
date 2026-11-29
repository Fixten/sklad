import { useNavigate } from "react-router";

import { isFeatureEnabled } from "@/config/features";
import type { MaterialModel } from "@/features/Material/Material.model";
import type { MaterialTypeModel } from "@/features/MaterialType/MaterialType.model";
import { UnitShortLabels } from "@/features/units";
import type { VariantModel } from "@/features/Variant/Variant.model";
import { formatLocalDate } from "@/lib/date";
import Typography from "@ui/Typography";

import {
  CreateActionButton,
  SuppliesActionButton,
} from "../../../ActionButtons";
import HiddenMessage from "../../../HiddenMessage";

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
      {props.hidden ? <HiddenMessage /> : null}
      {context ? <Typography variant="caption">{context}</Typography> : null}
      <Typography variant="caption">
        Остаток: {stock} {UnitShortLabels[props.variant.unit]}
      </Typography>
      {props.lastSupply ? (
        <Typography variant="caption">
          {`Последняя поставка: ${formatLocalDate(props.lastSupply)}`}
        </Typography>
      ) : null}
      {isFeatureEnabled("supply") ? (
        <div className="flex items-center gap-2 self-start">
          {props.hidden ? null : (
            <CreateActionButton
              label="Добавить поставку"
              onClick={() => {
                void navigate(props.supplyTo);
              }}
            />
          )}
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
