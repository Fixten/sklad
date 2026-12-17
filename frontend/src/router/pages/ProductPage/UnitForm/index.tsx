import { useParams } from "react-router";

import useMaterialData from "@/features/Material/useMaterial";
import useProductTemplateData from "@/features/ProductTemplate/useProductTemplate";
import useSupplyData from "@/features/Supply/useSupply";
import useVariantData from "@/features/Variant/useVariant";
import PageLayout from "@/layout/PageLayout";
import pathsRouter from "@/router/paths.router";
import InlineError from "@ui/InlineError";
import Link from "@ui/Link";
import { Spinner } from "@ui/Spinner";
import Typography from "@ui/Typography";

import UnitCreateForm from "./UnitCreateForm";

export default function UnitForm() {
  const { id } = useParams();
  const templates = useProductTemplateData();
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

  return (
    <PageLayout
      title="Новый экземпляр"
      back={{ to: pathsRouter.products, label: "Изделия" }}
    >
      {isLoading ? (
        <div className="flex items-center gap-3">
          <Spinner />
          <Typography variant="caption" className="text-muted-foreground">
            Загрузка…
          </Typography>
        </div>
      ) : null}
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
        <Typography variant="caption" className="text-muted-foreground">
          Изделие в архиве. Восстановите его, чтобы добавить экземпляр.
        </Typography>
      ) : null}
      {ready && allTemplates.length > 0 && !template && !archivedTemplate ? (
        <Typography variant="caption" className="text-muted-foreground">
          Запись не найдена
        </Typography>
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
