import { useParams } from "react-router";

import useMaterialData from "@/features/Material/useMaterial";
import useProductTemplateData, {
  useProductTemplateMutations,
} from "@/features/ProductTemplate/useProductTemplate";
import useSupplyData from "@/features/Supply/useSupply";
import useVariantData from "@/features/Variant/useVariant";
import PageLayout from "@/layout/PageLayout";
import pathsRouter from "@/router/paths.router";
import { Button } from "@ui/Button";
import InlineError from "@ui/InlineError";
import Link from "@ui/Link";
import { toastError, toastSuccess } from "@ui/Toast";
import Typography from "@ui/Typography";

import LoadingNote from "../shared/LoadingNote";

import UnitCreateForm from "./UnitCreateForm";

export default function UnitForm() {
  const { id } = useParams();
  const templates = useProductTemplateData();
  const { restoreMutation } = useProductTemplateMutations();
  const variants = useVariantData();
  const materials = useMaterialData();
  const supplies = useSupplyData({});
  const queries = [
    templates.query,
    variants.query,
    materials.query,
    supplies.query,
  ];
  const isLoading = queries.some((query) => query.isLoading);
  const isError = queries.some((query) => query.isError);
  const activeTemplates = templates.getActiveData();
  const allTemplates = templates.getAllData();
  const ready = !isLoading && !isError;
  const template = activeTemplates.find((row) => String(row.id) === id);
  const archivedTemplate = allTemplates.find(
    (row) => String(row.id) === id && row.deleted_at,
  );

  function restore() {
    if (!archivedTemplate) return;
    restoreMutation.mutate(archivedTemplate.id, {
      onSuccess: () => toastSuccess("Восстановлено"),
      onError: () => toastError("Не удалось восстановить изделие"),
    });
  }

  return (
    <PageLayout title="Новый экземпляр" caption={template?.name}>
      {isLoading ? <LoadingNote /> : null}
      {isError ? <InlineError message="Не удалось загрузить данные" /> : null}
      {ready && allTemplates.length === 0 ? (
        <div className="flex flex-col items-start gap-2">
          <Typography variant="caption" className="text-muted-foreground">
            Изделий пока нет.
          </Typography>
          <Link to={pathsRouter.products}>Добавить изделие</Link>
        </div>
      ) : null}
      {ready && archivedTemplate ? (
        <div className="flex flex-col items-start gap-2">
          <Typography variant="caption" className="text-muted-foreground">
            Изделие в архиве. Восстановите его, чтобы добавить экземпляр.
          </Typography>
          <Button
            variant="outline"
            onClick={restore}
            pending={restoreMutation.isPending}
            pendingLabel="Восстанавливаем…"
          >
            Восстановить
          </Button>
        </div>
      ) : null}
      {ready && allTemplates.length > 0 && !template && !archivedTemplate ? (
        <div className="flex flex-col items-start gap-2">
          <Typography variant="caption" className="text-muted-foreground">
            Запись не найдена
          </Typography>
          <Link to={pathsRouter.products}>К списку изделий</Link>
        </div>
      ) : null}
      {ready && template ? (
        <UnitCreateForm
          product={template}
          variantMap={variants.getMap()}
          materialMap={materials.getMap()}
          supplies={supplies.getActiveData()}
        />
      ) : null}
    </PageLayout>
  );
}
