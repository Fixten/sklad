import { useFieldArray, useWatch } from "react-hook-form";

import useMaterialData from "@/features/Material/useMaterial";
import useVariantData from "@/features/Variant/useVariant";
import { Button } from "@ui/Button";
import Collapsible from "@ui/Collapsible";
import { Form } from "@ui/Form";
import { Plus, Trash2 } from "@ui/Icon";
import IconButton from "@ui/IconButton";
import InlineError from "@ui/InlineError";
import { FieldGroup } from "@ui/InputFieldGroup";
import { LeaveGuard } from "@ui/LeaveGuard";

import RowDetailsFields from "./DetailsFields/RowDetailsFields";
import SharedFields from "./DetailsFields/SharedFields";
import { supplyRowDefaults } from "./supplyForm";
import TargetFields from "./TargetFields";
import type { SupplyCreateForm } from "./useSupplyCreateForm";

interface Props {
  form: SupplyCreateForm["form"];
  onSubmit: SupplyCreateForm["onSubmit"];
  saveDraft: SupplyCreateForm["saveDraft"];
  discardDraft: SupplyCreateForm["discardDraft"];
}

export default function SupplyCreate(props: Props) {
  const { fields, append, remove } = useFieldArray({
    control: props.form.control,
    name: "rows",
  });
  const rows = useWatch({ control: props.form.control, name: "rows" });
  const { getMap: getMaterials } = useMaterialData();
  const { getMap: getVariants } = useVariantData();
  const materials = getMaterials();
  const variants = getVariants();
  const shouldBlock =
    props.form.formState.isDirty && !props.form.formState.isSubmitting;

  return (
    <Form
      form={props.form}
      onSubmit={props.onSubmit}
      className="flex flex-col gap-8"
    >
      <SharedFields />

      <FieldGroup className="gap-6">
        {fields.map((field, index) => {
          const row = rows[index] ?? supplyRowDefaults;
          const material = materials.get(Number(row.materialId));
          const variant = variants.get(Number(row.variantId));
          const fallbackTitle = `Вариант ${String(index + 1)}`;
          const title =
            material && variant
              ? `${material.name} - ${variant.name}`
              : fallbackTitle;

          return (
            <section key={field.id} className="bg-card rounded-none p-4">
              <Collapsible
                title={title}
                action={
                  fields.length > 1 ? (
                    <IconButton
                      aria-label={`Удалить строку ${String(index + 1)}`}
                      variant="ghost"
                      onClick={() => remove(index)}
                    >
                      <Trash2 />
                    </IconButton>
                  ) : undefined
                }
              >
                <TargetFields rowId={index} />
                <RowDetailsFields rowId={index} />
              </Collapsible>
            </section>
          );
        })}
      </FieldGroup>

      <div className="flex justify-center">
        <IconButton
          aria-label="Добавить строку"
          onClick={() => append({ ...supplyRowDefaults })}
        >
          <Plus />
        </IconButton>
      </div>

      <InlineError message={props.form.rootError.message} />
      <Button
        type="submit"
        pending={props.form.formState.isSubmitting}
        pendingLabel="Сохраняем…"
        className="self-start"
      >
        Сохранить
      </Button>
      <LeaveGuard
        shouldBlock={shouldBlock}
        title="Покинуть страницу?"
        description="В форме есть несохранённые данные. Можно сохранить черновик и вернуться позже или сбросить форму."
        saveAndLeaveLabel="Сохранить черновик и уйти"
        discardAndLeaveLabel="Уйти и сбросить форму"
        stayLabel="Остаться"
        onSaveAndLeave={props.saveDraft}
        onDiscardAndLeave={props.discardDraft}
      />
    </Form>
  );
}
