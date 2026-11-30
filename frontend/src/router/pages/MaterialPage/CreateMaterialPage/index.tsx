import { useNavigate } from "react-router";

import PageLayout from "@/layout/PageLayout";
import pathsRouter from "@/router/paths.router";

import MaterialEditForm from "../MaterialCardPage/EditForm";
import { useOptionalFiniteSearchParam } from "../useOptionalFiniteSearchParam";

export default function CreateMaterialPage() {
  const navigate = useNavigate();
  const defaultTypeId = useOptionalFiniteSearchParam("typeId");

  return (
    <PageLayout title="Добавить материал">
      <MaterialEditForm
        defaultTypeId={defaultTypeId}
        onDone={() => void navigate(pathsRouter.material)}
      />
    </PageLayout>
  );
}
