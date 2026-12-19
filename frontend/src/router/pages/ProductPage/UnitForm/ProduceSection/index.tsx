import { useFormContext, useWatch } from "react-hook-form";

import Collapsible from "@ui/Collapsible";
import { FormInputField } from "@ui/InputField";
import Typography from "@ui/Typography";

import {
  isValidUnitCount,
  type UnitFormValues,
} from "../../shared/unitFormValues";

interface Props {
  instructions?: string | null;
}

export default function ProduceSection(props: Props) {
  const { control } = useFormContext<UnitFormValues>();
  const count = useWatch({ control, name: "count" });
  const validCount = isValidUnitCount(Number(count));

  return (
    <>
      <FormInputField
        control={control}
        name="count"
        label="Количество экземпляров"
        type="text"
        inputMode="numeric"
        hint={validCount ? undefined : "От 1 до 100, целое число"}
      />
      {props.instructions ? (
        <Collapsible title="Инструкция по производству" defaultOpen={false}>
          <Typography className="whitespace-pre-line">
            {props.instructions}
          </Typography>
        </Collapsible>
      ) : null}
    </>
  );
}
