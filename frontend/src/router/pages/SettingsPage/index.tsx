import useSettings from "@/features/Settings/useSettings";
import PageLayout from "@/layout/PageLayout";
import { Spinner } from "@ui/Spinner";
import Typography from "@ui/Typography";

import SettingsForm from "./SettingsForm";

export default function SettingsPage() {
  const { query, mutation } = useSettings();

  let content = (
    <div className="border-border border p-6">
      <SettingsForm
        key={String(query.data?.id)}
        workHourCost={query.data?.work_hour_cost ?? 0}
        onSubmit={async (draft) => {
          await mutation.mutateAsync(draft.work_hour_cost);
        }}
      />
    </div>
  );

  if (query.isLoading) {
    content = <Spinner aria-label="Загрузка" />;
  } else if (query.isError || !query.data) {
    content = (
      <Typography role="alert">Не удалось загрузить настройки</Typography>
    );
  }

  return <PageLayout title="Настройки">{content}</PageLayout>;
}
