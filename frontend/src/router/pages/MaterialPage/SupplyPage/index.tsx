import SupplyCreate from "@/features/Supply/SupplyCreate";
import PageLayout from "@/layout/PageLayout";

export default function SupplyPage() {
  return (
    <PageLayout title="Добавить поставку">
      <SupplyCreate />
    </PageLayout>
  );
}
