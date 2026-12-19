import { useFormContext } from "react-hook-form";

import Collapsible from "@ui/Collapsible";
import { FormInputField } from "@ui/InputField";
import Typography from "@ui/Typography";

import type { UnitFormValues } from "../../shared/unitFormValues";

interface Props {
  instructions?: string | null;
}

export default function ProduceSection(props: Props) {
  const { control } = useFormContext<UnitFormValues>();

  return (
    <>
      <FormInputField
        control={control}
        name="count"
        label="Количество экземпляров"
        type="text"
        inputMode="numeric"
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
