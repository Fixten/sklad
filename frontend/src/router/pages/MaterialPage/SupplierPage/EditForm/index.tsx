import { generatePath, useNavigate } from "react-router";

import { ApiError } from "@/api/api-error";
import type { SupplierModel } from "@/features/Supplier/Supplier.model";
import { useSupplierMutations } from "@/features/Supplier/useSupplier";
import pathsRouter from "@/router/paths.router";
import { Button } from "@ui/Button";
import { Form, useZodForm } from "@ui/Form";
import InlineError from "@ui/InlineError";
import { FormInputField } from "@ui/InputField";
import { FieldGroup } from "@ui/InputFieldGroup";
import { toastSuccess } from "@ui/Toast";

import type { SupplierEditDraft } from "./schema";
import { supplierEditSchema } from "./schema";

interface Props {
  entity?: SupplierModel;
  onDone: () => void;
}

export default function SupplierEditForm(props: Props) {
  const navigate = useNavigate();
  const { addMutation, updateMutation } = useSupplierMutations();
  const entity = props.entity;
  const form = useZodForm({
    schema: supplierEditSchema,
    defaultValues: {
      name: entity?.name ?? "",
      description: entity?.description ?? "",
      url: entity?.url ?? "",
      contact: entity?.contact ?? "",
    },
  });
  const hidden = Boolean(entity?.deleted_at);

  async function onSubmit(draft: SupplierEditDraft) {
    form.rootError.clear();

    try {
      if (entity) {
        const dto = hidden
          ? { name: draft.name }
          : {
              name: draft.name,
              description: draft.description,
              url: draft.url,
              contact: draft.contact,
            };
        await updateMutation.mutateAsync({ dto, id: entity.id });
        toastSuccess("Поставщик сохранён");
        props.onDone();
      } else {
        const created = await addMutation.mutateAsync({
          name: draft.name,
          description: draft.description,
          url: draft.url,
          contact: draft.contact,
        });
        toastSuccess("Поставщик создан");
        void navigate(
          generatePath(pathsRouter.supplierItem, { id: String(created.id) }),
        );
      }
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
        <FormInputField control={form.control} name="name" label="Название" />
        {hidden ? null : (
          <>
            <FormInputField
              control={form.control}
              name="description"
              label="Описание"
            />
            <FormInputField control={form.control} name="url" label="Ссылка" />
            <FormInputField
              control={form.control}
              name="contact"
              label="Контакт"
            />
          </>
        )}
      </FieldGroup>
      <InlineError message={form.rootError.message} />
      <div className="flex gap-4">
        <Button
          type="submit"
          pending={addMutation.isPending || updateMutation.isPending}
          pendingLabel="Сохраняем"
        >
          Сохранить
        </Button>
      </div>
    </Form>
  );
}
