import { useNavigate } from "react-router";

import PageLayout from "@/layout/PageLayout";
import pathsRouter from "@/router/paths.router";
import CommandPalette from "@ui/CommandPalette";

import TemplateCatalog from "./Catalog";

export default function ProductPage() {
  const navigate = useNavigate();

  return (
    <PageLayout title="Изделия">
      <CommandPalette
        heading="Действия"
        emptyMessage="Ничего не нашлось"
        items={[
          {
            value: "product-new",
            label: "Добавить изделие",
            onSelect: () => {
              void navigate(pathsRouter.productNew);
            },
          },
        ]}
      />
      <TemplateCatalog />
    </PageLayout>
  );
}
