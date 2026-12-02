import { ApiError } from "@/api/api-error";
import type { ProductTemplateModel } from "@/features/ProductTemplate/ProductTemplate.model";
import { useProductTemplateMutations } from "@/features/ProductTemplate/useProductTemplate";
import { Button } from "@ui/Button";
import { Form, useZodForm } from "@ui/Form";
import InlineError from "@ui/InlineError";
import { FormInputField } from "@ui/InputField";
import { FieldGroup } from "@ui/InputFieldGroup";
import { toastSuccess } from "@ui/Toast";

import { templateRenameSchema, type TemplateRenameValues } from "./schema";

interface Props {
  template: ProductTemplateModel;
  onDone: () => void;
}

export default function RenameTemplateForm(props: Props) {
  const { updateMutation } = useProductTemplateMutations();
  const form = useZodForm({
    schema: templateRenameSchema,
    defaultValues: { name: props.template.name },
  });

  async function onSubmit(values: TemplateRenameValues) {
    form.rootError.clear();

    try {
      await updateMutation.mutateAsync({
        id: props.template.id,
        dto: { name: values.name },
      });
      toastSuccess("Шаблон сохранён");
      props.onDone();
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
      className="flex max-w-2xl flex-col gap-6"
    >
      <FieldGroup className="gap-6">
        <FormInputField control={form.control} name="name" label="Название" />
      </FieldGroup>
      <InlineError message={form.rootError.message} />
      <div className="flex gap-4">
        <Button
          type="submit"
          pending={updateMutation.isPending}
          pendingLabel="Сохраняем"
        >
          Сохранить
        </Button>
        <Button variant="outline" onClick={props.onDone}>
          Отмена
        </Button>
      </div>
    </Form>
  );
}
