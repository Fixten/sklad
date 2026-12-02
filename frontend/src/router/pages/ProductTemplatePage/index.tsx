import { useNavigate } from "react-router";

import PageLayout from "@/layout/PageLayout";
import pathsRouter from "@/router/paths.router";
import CommandPalette from "@ui/CommandPalette";

import TemplateCatalog from "./Catalog";

export default function ProductTemplatePage() {
  const navigate = useNavigate();

  return (
    <PageLayout title="Шаблоны изделий">
      <CommandPalette
        heading="Действия"
        emptyMessage="Ничего не нашлось"
        items={[
          {
            value: "template-new",
            label: "Добавить шаблон",
            onSelect: () => {
              void navigate(pathsRouter.productTemplateNew);
            },
          },
        ]}
      />
      <TemplateCatalog />
    </PageLayout>
  );
}
