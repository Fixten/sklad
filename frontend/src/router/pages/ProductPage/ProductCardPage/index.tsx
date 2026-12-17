import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { generatePath, useNavigate, useParams } from "react-router";

import useMaterialData from "@/features/Material/useMaterial";
import useProductItemData from "@/features/ProductItem/useProductItem";
import type { ProductTemplateModel } from "@/features/ProductTemplate/ProductTemplate.model";
import useProductTemplateData, {
  productTemplateQueryKey,
  useProductTemplateMutations,
} from "@/features/ProductTemplate/useProductTemplate";
import useVariantData from "@/features/Variant/useVariant";
import PageLayout from "@/layout/PageLayout";
import pathsRouter from "@/router/paths.router";
import { CreateActionButton, EditActionButton } from "@ui/ActionButtons";
import EntityActions from "@ui/EntityActions";
import InlineError from "@ui/InlineError";
import { toastError, toastSuccess } from "@ui/Toast";
import Typography from "@ui/Typography";

import TemplateForm from "../ProductForm";
import LoadingNote from "../shared/LoadingNote";
import { productDeleteCaption } from "../shared/productDeleteCaption";
import productStock, { stockOf } from "../shared/productStock";

import DuplicateActionButton from "./DuplicateActionButton";
import Field from "./Field";
import RecipeSection from "./RecipeSection";
import UnitsSection from "./UnitsSection";

export default function ProductCardPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const templates = useProductTemplateData();
  const items = useProductItemData();
  const materials = useMaterialData();
  const variants = useVariantData();
  const { removeMutation, restoreMutation } = useProductTemplateMutations();
  const [editingId, setEditingId] = useState<number>();

  const isLoading =
    templates.query.isLoading ||
    items.query.isLoading ||
    materials.query.isLoading ||
    variants.query.isLoading;
  const isError =
    templates.query.isError ||
    items.query.isError ||
    materials.query.isError ||
    variants.query.isError;

  if (isLoading) {
    return (
      <PageLayout title="">
        <LoadingNote />
      </PageLayout>
    );
  }

  if (isError) {
    return (
      <PageLayout title="">
        <div data-testid="product-page-error">
          <InlineError message="Не удалось загрузить данные" />
        </div>
      </PageLayout>
    );
  }

  const template = templates.getMap().get(Number(id));
  if (!template) {
    return <PageLayout title="Запись не найдена" />;
  }

  const materialMap = materials.getMap();
  const variantMap = variants.getMap();
  const stock = productStock(items.getAllData());
  const units = items
    .getAllData()
    .filter((unit) => unit.product_template_id === template.id)
    .sort((left, right) => right.created_at.localeCompare(left.created_at));
  const hours = (value?: number | null) =>
    value == null ? "не указано" : String(value);
  const editing = editingId === template.id;
  const hidden = Boolean(template.deleted_at);
  const unitFormPath = generatePath(pathsRouter.productUnitNew, {
    id: String(template.id),
  });

  const duplicate = (source: ProductTemplateModel) => {
    void navigate(pathsRouter.productNew, {
      state: { duplicateFrom: source },
    });
  };

  const handleDelete = async () => {
    try {
      await removeMutation.mutateAsync(template.id);
      const result = await templates.query.refetch();
      if (result.isError || !result.data) {
        await queryClient.invalidateQueries({
          queryKey: productTemplateQueryKey,
        });
      }
      toastSuccess("Удалено");
      void navigate(pathsRouter.products);
    } catch {
      toastError("Не удалось удалить изделие");
    }
  };

  const handleRestore = () => {
    restoreMutation.mutate(template.id, {
      onSuccess: () => toastSuccess("Восстановлено"),
      onError: () => toastError("Не удалось восстановить изделие"),
    });
  };

  if (editing) {
    return (
      <PageLayout title={template.name} hidden={hidden} hiddenLabel="Архив">
        <TemplateForm
          template={template}
          onDone={() => setEditingId(undefined)}
        />
      </PageLayout>
    );
  }

  const actions = hidden ? (
    <div className="flex flex-wrap gap-2" data-testid="page-actions">
      <EditActionButton deleted onClick={() => setEditingId(template.id)} />
      <EntityActions
        isHidden
        onDelete={() => undefined}
        onRestore={handleRestore}
        restoreBusy={restoreMutation.isPending}
      />
    </div>
  ) : (
    <div className="flex flex-wrap gap-2" data-testid="page-actions">
      <CreateActionButton
        label="Сделать"
        onClick={() => {
          void navigate(unitFormPath);
        }}
      />
      <EditActionButton onClick={() => setEditingId(template.id)} />
      <DuplicateActionButton onClick={() => duplicate(template)} />
      <EntityActions
        isHidden={false}
        onDelete={handleDelete}
        onRestore={() => undefined}
        deleteBusy={removeMutation.isPending}
        deleteCaption={productDeleteCaption(units.length)}
      />
    </div>
  );

  return (
    <PageLayout
      title={template.name}
      caption={`В наличии: ${String(stockOf(stock, template.id))}`}
      hidden={hidden}
      hiddenLabel="Архив"
      actions={actions}
    >
      <Field label="Описание" value={template.description} />
      {template.production_instructions ? (
        <Field label="Инструкция" value={template.production_instructions} />
      ) : null}
      {template.drawing_description ? (
        <Field label="Рисунок" value={template.drawing_description} />
      ) : null}
      <Field
        label="Ожидаемые часы производства"
        value={hours(template.expected_production_work_hours)}
      />
      <Field
        label="Часы разработки"
        value={hours(template.development_work_hours)}
      />
      <Typography variant="caption" className="text-muted-foreground">
        Часы разработки информационные и не включаются в стоимость экземпляра.
      </Typography>

      <RecipeSection
        materials={template.materials}
        variantMap={variantMap}
        materialMap={materialMap}
      />
      <UnitsSection units={units} />
    </PageLayout>
  );
}
