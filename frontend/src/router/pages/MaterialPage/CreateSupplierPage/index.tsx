import { useNavigate } from "react-router";

import PageLayout from "@/layout/PageLayout";
import pathsRouter from "@/router/paths.router";

import SupplierEditForm from "../SupplierPage/EditForm";

export default function CreateSupplierPage() {
  const navigate = useNavigate();

  return (
    <PageLayout title="Добавить поставщика">
      <SupplierEditForm onDone={() => void navigate(pathsRouter.suppliers)} />
    </PageLayout>
  );
}
