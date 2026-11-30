import { useNavigate } from "react-router";

import PageLayout from "@/layout/PageLayout";
import pathsRouter from "@/router/paths.router";

import { useOptionalFiniteSearchParam } from "../useOptionalFiniteSearchParam";
import VariantEditForm from "../VariantPage/EditForm";

export default function CreateVariantPage() {
  const navigate = useNavigate();
  const defaultMaterialId = useOptionalFiniteSearchParam("materialId");

  return (
    <PageLayout title="Добавить вариант">
      <VariantEditForm
        defaultMaterialId={defaultMaterialId}
        onDone={() => void navigate(pathsRouter.material)}
      />
    </PageLayout>
  );
}
