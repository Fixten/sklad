import type { SupplyModel } from "@/features/Supply/Supply.model";
import DetailsFields from "@/features/Supply/SupplyCreate/DetailsFields";
import UnitPicker from "@/features/Supply/SupplyCreate/TargetFields/TargetPickers/UnitPicker";
import type { SupplyContext } from "@/router/pages/MaterialPage/SuppliesPage/supplyContext";
import { Button } from "@ui/Button";
import { Form } from "@ui/Form";
import InlineError from "@ui/InlineError";
import { FieldGroup } from "@ui/InputFieldGroup";
import { LeaveGuard } from "@ui/LeaveGuard";

import useSupplyEditForm from "./useSupplyEditForm";
import VariantPicker from "./VariantPicker";

interface Props {
  supply: SupplyModel;
  context: SupplyContext;
  onDone: (supply: SupplyModel) => void;
  onCancel: () => void;
}

export default function SupplyEditForm(props: Props) {
  const { form, onSubmit } = useSupplyEditForm(
    props.supply,
    props.context,
    props.onDone,
  );
  const shouldBlock = form.formState.isDirty && !form.formState.isSubmitting;

  function onCancel() {
    if (form.formState.isSubmitting) {
      return;
    }

    props.onCancel();
  }

  return (
    <Form
      form={form}
      onSubmit={onSubmit}
      className="flex max-w-2xl flex-col gap-8"
    >
      <FieldGroup className="grid gap-5 sm:grid-cols-2">
        <VariantPicker />
        <UnitPicker />
      </FieldGroup>
      <DetailsFields />
      <InlineError message={form.rootError.message} />
      <div className="flex gap-4">
        <Button
          type="submit"
          pending={form.formState.isSubmitting}
          pendingLabel="Сохраняем…"
        >
          Готово
        </Button>
        <Button variant="outline" onClick={onCancel}>
          Отмена
        </Button>
      </div>
      <LeaveGuard shouldBlock={shouldBlock} />
    </Form>
  );
}
