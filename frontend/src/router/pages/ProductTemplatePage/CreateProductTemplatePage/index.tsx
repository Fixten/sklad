import { useLocation, useNavigate } from "react-router";

import type { ProductTemplateModel } from "@/features/ProductTemplate/ProductTemplate.model";
import PageLayout from "@/layout/PageLayout";
import pathsRouter from "@/router/paths.router";

import TemplateForm from "../TemplateForm";

interface DuplicateState {
  duplicateFrom?: ProductTemplateModel;
}

export default function CreateProductTemplatePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as DuplicateState | null;
  const duplicateFrom = state?.duplicateFrom;

  return (
    <PageLayout title="Добавить шаблон">
      <TemplateForm
        template={duplicateFrom}
        duplicate={Boolean(duplicateFrom)}
        onDone={() => void navigate(pathsRouter.productTemplates)}
      />
    </PageLayout>
  );
}
