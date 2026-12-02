import { ApiError } from "@/api/api-error";
import { Button } from "@ui/Button";
import { Form, useZodForm } from "@ui/Form";
import InlineError from "@ui/InlineError";
import { FormInputField } from "@ui/InputField";
import { FieldGroup } from "@ui/InputFieldGroup";
import { toastSuccess } from "@ui/Toast";

import { settingsSchema } from "../schema";
import type { SettingsDraft } from "../schema";

interface Props {
  workHourCost: number;
  onSubmit: (draft: SettingsDraft) => Promise<void>;
}

export default function SettingsForm(props: Props) {
  const form = useZodForm({
    schema: settingsSchema,
    defaultValues: {
      workHourCost: String(props.workHourCost / 100),
    },
  });

  async function onSubmit(draft: SettingsDraft) {
    form.rootError.clear();

    try {
      await props.onSubmit(draft);
      form.reset(
        { workHourCost: String(draft.work_hour_cost / 100) },
        { keepDirtyValues: true },
      );
      toastSuccess("Сохранено");
    } catch (error) {
      form.rootError.set(
        error instanceof ApiError ? error.message : "Не удалось сохранить",
      );
    }
  }

  return (
    <Form
      form={form}
      onSubmit={onSubmit}
      className="flex max-w-md flex-col gap-6"
    >
      <FieldGroup className="gap-6">
        <FormInputField
          control={form.control}
          name="workHourCost"
          label="Стоимость часа работы"
          type="number"
          inputMode="numeric"
          min="0"
          step="1"
          unit="руб./час"
        />
      </FieldGroup>
      <InlineError message={form.rootError.message} />
      <div className="flex gap-4">
        <Button
          type="submit"
          pending={form.formState.isSubmitting}
          pendingLabel="Сохраняем"
        >
          Сохранить
        </Button>
      </div>
    </Form>
  );
}
