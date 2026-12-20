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

export default function UnitCreateForm(props: Props) {
  const {
    form,
    mode,
    setMode,
    onSubmit,
    allocation,
    estimate,
    inlineRootError,
    submitRootError,
  } = useUnitCreateForm(props.product, props.variantMap, props.supplies);
  const recordExisting = mode === "record-existing";

  return (
    <Form
      form={form}
      onSubmit={onSubmit}
      className="flex flex-col gap-10 max-sm:[&_*:focus]:scroll-mb-32"
    >
      <LeaveGuard
        shouldBlock={form.formState.isDirty && !form.formState.isSubmitting}
      />
      <section className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-16">
        {estimate !== undefined && (
          <div className="flex flex-col gap-2">
            <Typography variant="label" className="text-muted-foreground">
              Себестоимость за экземпляр
            </Typography>
            <Typography variant="data">{`${formatAmount(estimate)} ₽`}</Typography>
          </div>
        )}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-pressed={recordExisting}
          onClick={() =>
            setMode(recordExisting ? "produce" : "record-existing")
          }
          className="text-muted-foreground -mx-4 self-start sm:ml-auto"
        >
          {recordExisting ? "Добавить новое" : "Добавить существующее"}
        </Button>
      </section>
      {inlineRootError && <InlineError message={inlineRootError} />}

      <section className="flex flex-col gap-6">
        {mode === "produce" && (
          <ProduceSection
            instructions={props.product.production_instructions}
          />
        )}

        <MaterialRows
          variantMap={props.variantMap}
          materialMap={props.materialMap}
          supplies={props.supplies}
          allocation={allocation}
        />
      </section>

      <section className="flex flex-col gap-6">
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
            label="Модификации"
          />
        </InputFieldGroup>
      </section>

      <div className="bg-background border-border sticky bottom-0 flex flex-col gap-3 border-t pt-3 pb-4 sm:static sm:flex-row sm:items-center sm:justify-end sm:gap-6 sm:border-t-0 sm:p-0">
        {submitRootError && <InlineError message={submitRootError} />}
        <Button
          type="submit"
          pending={form.formState.isSubmitting}
          pendingLabel="Сохраняем…"
        >
          Сохранить
        </Button>
      </div>
    </Form>
  );
}
