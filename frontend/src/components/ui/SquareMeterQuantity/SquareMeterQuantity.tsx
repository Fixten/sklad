import type { ReactNode } from "react";

import { FieldGroup } from "@ui/InputFieldGroup";
import Typography from "@ui/Typography";

export interface Props {
  lengthField: ReactNode;
  widthField: ReactNode;
  area?: number;
  savedQuantity?: string;
}

export default function SquareMeterQuantity(props: Props) {
  const currentQuantity = props.area ?? props.savedQuantity;

  return (
    <FieldGroup className="gap-3">
      <div className="grid gap-5 sm:grid-cols-2">
        {props.lengthField}
        {props.widthField}
      </div>
      <div className="flex items-start justify-between gap-6">
        <Typography variant="label" className="text-muted-foreground">
          Площадь
        </Typography>
        <div className="flex flex-col items-end gap-1 text-right">
          {currentQuantity === undefined || currentQuantity === "" ? null : (
            <Typography variant="data">{currentQuantity} м²</Typography>
          )}
          {props.area !== undefined && props.savedQuantity ? (
            <Typography variant="caption" className="text-muted-foreground">
              Сохранено: {props.savedQuantity} м²
            </Typography>
          ) : null}
        </div>
      </div>
    </FieldGroup>
  );
}
