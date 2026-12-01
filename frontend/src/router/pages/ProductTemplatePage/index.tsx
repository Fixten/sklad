import PageLayout from "@/layout/PageLayout";
import CommandPalette from "@ui/CommandPalette";

import TemplateCatalog from "./Catalog";

export default function ProductTemplatePage() {
  return (
    <PageLayout title="Шаблоны изделий">
      <CommandPalette
        heading="Действия"
        emptyMessage="Ничего не нашлось"
        items={[
          {
            value: "template-new",
            label: "Добавить шаблон",
            onSelect: () => undefined,
          },
        ]}
      />
      <TemplateCatalog />
    </PageLayout>
  );
}
