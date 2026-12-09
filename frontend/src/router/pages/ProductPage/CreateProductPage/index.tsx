import useMaterialData from "@/features/Material/useMaterial";
import useProductTemplateData from "@/features/ProductTemplate/useProductTemplate";
import useSupplyData from "@/features/Supply/useSupply";
import useVariantData from "@/features/Variant/useVariant";
import PageLayout from "@/layout/PageLayout";
import InlineError from "@ui/InlineError";
import { Spinner } from "@ui/Spinner";
import Typography from "@ui/Typography";

import ProductItemCreateForm from "./ProductItemCreateForm";
import type { ProductItemFormValues } from "./productItemForm";

interface Props {
  initialValues?: ProductItemFormValues;
}

export default function CreateProductPage(props: Props) {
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
  const ready = !isLoading && !isError;
  const hasTemplates = activeTemplates.length > 0;

  return (
    <PageLayout title="Добавить изделие">
      {isLoading ? (
        <div className="flex items-center gap-3">
          <Spinner />
          <Typography variant="caption" className="text-muted-foreground">
            Загрузка…
          </Typography>
        </div>
      ) : null}
      {isError ? <InlineError message="Не удалось загрузить данные" /> : null}
      {ready && !hasTemplates ? (
        <Typography variant="caption" className="text-muted-foreground">
          Шаблонов пока нет. Создайте шаблон, затем добавляйте изделия.
        </Typography>
      ) : null}
      {ready && hasTemplates ? (
        <ProductItemCreateForm
          templates={activeTemplates}
          variantMap={variants.getMap()}
          materialMap={materials.getMap()}
          supplies={supplies.getActiveData()}
          initialValues={props.initialValues}
        />
      ) : null}
    </PageLayout>
  );
}
