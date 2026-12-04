import SupplyCreate from "@/features/Supply/SupplyCreate";
import useSupplyCreateForm from "@/features/Supply/SupplyCreate/useSupplyCreateForm";
import PageLayout from "@/layout/PageLayout";
import { Button } from "@ui/Button";

export default function SupplyPage() {
  const { form, onSubmit, saveDraft, discardDraft, restoreDraft, hasDraft } =
    useSupplyCreateForm();

  return (
    <PageLayout
      title="Добавить поставку"
      actions={
        hasDraft ? (
          <Button variant="outline" onClick={restoreDraft}>
            Восстановить черновик
          </Button>
        ) : undefined
      }
    >
      <SupplyCreate
        form={form}
        onSubmit={onSubmit}
        saveDraft={saveDraft}
        discardDraft={discardDraft}
      />
    </PageLayout>
  );
}
