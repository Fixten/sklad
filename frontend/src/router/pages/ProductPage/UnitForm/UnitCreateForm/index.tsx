import type { MaterialModel } from "@/features/Material/Material.model";
import type { ProductTemplateModel } from "@/features/ProductTemplate/ProductTemplate.model";
import type { SupplyModel } from "@/features/Supply/Supply.model";
import type { VariantModel } from "@/features/Variant/Variant.model";
import { formatAmount } from "@/lib/amount";
import { Button } from "@ui/Button";
import { Form } from "@ui/Form";
import InlineError from "@ui/InlineError";
import { FormInputField } from "@ui/InputField";
import InputFieldGroup from "@ui/InputFieldGroup";
import { LeaveGuard } from "@ui/LeaveGuard";
import { FormRadioGroup } from "@ui/RadioGroup";
import Typography from "@ui/Typography";

import MaterialRows from "../../shared/MaterialRows";
import ProduceSection from "../ProduceSection";

import useUnitCreateForm from "./useUnitCreateForm";

interface Props {
  product: ProductTemplateModel;
  variantMap: Map<number, VariantModel>;
  materialMap: Map<number, MaterialModel>;
  supplies: SupplyModel[];
}

const modeOptions = [
  {
    value: "produce",
    label: "Произвести",
    description: "Спишет материалы с поставок, стоимость рассчитается",
  },
  {
    value: "record-existing",
    label: "Записать существующее",
    description: "Запасы не изменятся, стоимость не рассчитается",
  },
];

export default function UnitCreateForm(props: Props) {
  const {
    form,
    mode,
    onSubmit,
    allocation,
    estimate,
    inlineRootError,
    submitRootError,
  } = useUnitCreateForm(props.product, props.variantMap, props.supplies);

  return (
    <Form
      form={form}
      onSubmit={onSubmit}
      className="flex flex-col gap-6 max-sm:[&_*:focus]:scroll-mb-32"
    >
      <LeaveGuard
        shouldBlock={form.formState.isDirty && !form.formState.isSubmitting}
      />
      <FormRadioGroup
        control={form.control}
        name="mode"
        label="Способ создания"
        options={modeOptions}
      />

      {mode === "produce" && (
        <ProduceSection instructions={props.product.production_instructions} />
      )}

      <MaterialRows
        variantMap={props.variantMap}
        materialMap={props.materialMap}
        supplies={props.supplies}
        allocation={allocation}
      />

      {inlineRootError && <InlineError message={inlineRootError} />}

      <InputFieldGroup label="Затраты и заметки">
        <FormInputField
          control={form.control}
          name="actualProductionWorkHours"
          label="Фактические часы производства"
          type="text"
          inputMode="decimal"
        />
        <FormInputField
          control={form.control}
          name="additionalCost"
          label="Дополнительные расходы"
          type="text"
          inputMode="decimal"
          unit="₽"
        />
        <FormInputField control={form.control} name="notes" label="Заметки" />
        <FormInputField
          control={form.control}
          name="modifications"
          label="Изменения"
        />
      </InputFieldGroup>

      <div className="bg-background border-border sticky bottom-0 flex flex-col gap-3 border-t pt-3 pb-4 sm:static sm:border-t-0 sm:p-0">
        {estimate !== undefined && (
          <div className="flex items-baseline gap-2">
            <Typography variant="caption" className="text-muted-foreground">
              Предварительная себестоимость за экземпляр
            </Typography>
            <Typography variant="data">
              {`${formatAmount(estimate)} ₽`}
            </Typography>
          </div>
        )}
        {submitRootError && <InlineError message={submitRootError} />}
        <Button
          type="submit"
          pending={form.formState.isSubmitting}
          pendingLabel="Сохраняем…"
          className="self-start"
        >
          Сохранить
        </Button>
      </div>
    </Form>
  );
}
