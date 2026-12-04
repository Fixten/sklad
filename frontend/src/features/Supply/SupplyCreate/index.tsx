import { useFieldArray } from "react-hook-form";

import { Button } from "@ui/Button";
import { Form } from "@ui/Form";
import { Plus, Trash2 } from "@ui/Icon";
import IconButton from "@ui/IconButton";
import InlineError from "@ui/InlineError";
import { LeaveGuard } from "@ui/LeaveGuard";
import Typography from "@ui/Typography";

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

export default function SupplyCreate({
  form,
  onSubmit,
  saveDraft,
  discardDraft,
}: Props) {
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "rows",
  });
  const shouldBlock = form.formState.isDirty && !form.formState.isSubmitting;

  return (
    <Form form={form} onSubmit={onSubmit} className="flex flex-col gap-8">
      <SharedFields />

      <div className="flex flex-col gap-6">
        {fields.map((field, index) => (
          <section
            key={field.id}
            className="flex flex-col gap-6 rounded-md border p-4"
          >
            <div className="flex items-center justify-between gap-4">
              <Typography variant="label" className="text-muted-foreground">
                Вариант {String(index + 1)}
              </Typography>
              {fields.length > 1 ? (
                <IconButton
                  aria-label={`Удалить строку ${String(index + 1)}`}
                  variant="ghost"
                  onClick={() => remove(index)}
                >
                  <Trash2 />
                </IconButton>
              ) : null}
            </div>

            <TargetFields rowId={index} />
            <RowDetailsFields rowId={index} />
          </section>
        ))}
      </div>

      <div>
        <IconButton
          aria-label="Добавить строку"
          onClick={() => append({ ...supplyRowDefaults })}
        >
          <Plus />
        </IconButton>
      </div>

      <InlineError message={form.rootError.message} />
      <Button
        type="submit"
        pending={form.formState.isSubmitting}
        pendingLabel="Сохраняем…"
        className="self-end"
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
        onSaveAndLeave={saveDraft}
        onDiscardAndLeave={discardDraft}
      />
    </Form>
  );
}
