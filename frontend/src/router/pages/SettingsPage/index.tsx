import useSettings from "@/features/Settings/useSettings";
import PageLayout from "@/layout/PageLayout";

import SettingsForm from "./SettingsForm";

export default function SettingsPage() {
  const { query, mutation } = useSettings();

  if (query.isLoading) {
    return <PageLayout title="" />;
  }

  if (query.isError || !query.data) {
    return <PageLayout title="Не удалось загрузить настройки" />;
  }

  return (
    <PageLayout title="Настройки">
      <SettingsForm
        key={String(query.data.id)}
        workHourCost={query.data.work_hour_cost}
        onSubmit={async (draft) => {
          await mutation.mutateAsync(draft.work_hour_cost);
        }}
      />
    </PageLayout>
  );
}
