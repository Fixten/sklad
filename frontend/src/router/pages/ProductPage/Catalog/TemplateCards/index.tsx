import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { generatePath, useNavigate } from "react-router";

import useMaterialData from "@/features/Material/useMaterial";
import useMaterialTypeData from "@/features/MaterialType/useMaterialType";
import useProductItemData from "@/features/ProductItem/useProductItem";
import useProductTemplateData, {
  productTemplateQueryKey,
  useProductTemplateMutations,
} from "@/features/ProductTemplate/useProductTemplate";
import useVariantData from "@/features/Variant/useVariant";
import summarizeNames from "@/lib/summarizeNames";
import pathsRouter from "@/router/paths.router";
import { Button } from "@ui/Button";
import CatalogCard from "@ui/CatalogCard";
import EntityActions from "@ui/EntityActions";
import Fact from "@ui/Fact";
import { CopyIcon } from "@ui/Icon";
import IconButton from "@ui/IconButton";
import { toastError, toastSuccess } from "@ui/Toast";
import Typography from "@ui/Typography";

import { productDeleteCaption } from "../../shared/productDeleteCaption";
import productStock, { stockOf } from "../../shared/productStock";
import CardGrid from "../CardGrid";

interface Props {
  query: string;
  showArchived: boolean;
  setHasArchived: (value: boolean) => void;
}

export default function TemplateCards(props: Props) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const templates = useProductTemplateData();
  const items = useProductItemData();
  const materials = useMaterialData();
  const types = useMaterialTypeData();
  const variants = useVariantData();
  const { removeMutation, restoreMutation } = useProductTemplateMutations();

  const materialMap = materials.getMap();
  const typeMap = types.getMap();
  const variantMap = variants.getMap();
  const allItems = items.getAllData();
  const stock = productStock(allItems);

  const query = props.query.trim().toLowerCase();

  const variantLabel = (variantId: number) => {
    const variant = variantMap.get(variantId);
    if (!variant) return undefined;
    const material = materialMap.get(variant.material_id);
    const type = material ? typeMap.get(material.material_type_id) : undefined;
    return {
      name: variant.name,
      materialName: material?.name,
      typeName: type?.name,
    };
  };

  const templateSearchText = (template: {
    name: string;
    description?: string | null;
    materials: { material_variant_id: number }[];
  }) =>
    [
      template.name,
      template.description,
      ...template.materials.flatMap((row) => {
        const label = variantLabel(row.material_variant_id);
        return [label?.name, label?.materialName, label?.typeName];
      }),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

  const matching = templates
    .getAllData()
    .filter((template) => templateSearchText(template).includes(query));
  const visible = props.showArchived
    ? matching
    : matching.filter((template) => !template.deleted_at);

  const { setHasArchived } = props;
  useEffect(() => {
    setHasArchived(matching.some((template) => !!template.deleted_at));
  }, [matching, setHasArchived]);

  const catalogEmpty = templates.getAllData().length === 0 && !query;
  const emptyMessage = catalogEmpty ? "Изделий пока нет" : "Ничего не найдено";

  const handleDelete = async (id: number) => {
    try {
      await removeMutation.mutateAsync(id);
      const result = await templates.query.refetch();
      if (result.isError || !result.data) {
        await queryClient.invalidateQueries({
          queryKey: productTemplateQueryKey,
        });
      }
      toastSuccess("Удалено");
    } catch {
      toastError("Не удалось удалить изделие");
    }
  };

  const handleRestore = (id: number) => {
    restoreMutation.mutate(id, {
      onSuccess: () => toastSuccess("Восстановлено"),
      onError: () => toastError("Не удалось восстановить изделие"),
    });
  };

  const isLoading =
    templates.query.isLoading ||
    items.query.isLoading ||
    materials.query.isLoading ||
    types.query.isLoading ||
    variants.query.isLoading;
  const isError =
    templates.query.isError ||
    items.query.isError ||
    materials.query.isError ||
    types.query.isError ||
    variants.query.isError;

  return (
    <CardGrid
      loading={isLoading}
      error={isError}
      count={visible.length}
      empty={
        <div className="col-span-full flex flex-col items-center gap-4 py-8">
          <Typography variant="caption" className="text-muted-foreground">
            {emptyMessage}
          </Typography>
          {catalogEmpty ? (
            <Button
              variant="outline"
              onClick={() => {
                void navigate(pathsRouter.productNew);
              }}
            >
              Добавить изделие
            </Button>
          ) : null}
        </div>
      }
    >
      {visible.map((template) => {
        const names = template.materials
          .map((row) => variantLabel(row.material_variant_id)?.name)
          .filter((name): name is string => !!name);
        const summary = summarizeNames(names);
        const hours = template.expected_production_work_hours;
        const archived = Boolean(template.deleted_at);
        const unitCount = allItems.filter(
          (unit) => unit.product_template_id === template.id,
        ).length;

        return (
          <CatalogCard
            key={template.id}
            title={template.name}
            to={generatePath(pathsRouter.product, {
              id: String(template.id),
            })}
            description={template.description ?? undefined}
            hidden={archived}
            hiddenLabel="Архив"
            actions={
              archived ? (
                <EntityActions
                  isHidden
                  onDelete={() => undefined}
                  onRestore={() => handleRestore(template.id)}
                  restoreBusy={restoreMutation.isPending}
                />
              ) : (
                <div className="flex items-center gap-2">
                  <IconButton
                    aria-label="Дублировать"
                    title="Дублировать"
                    onClick={() => {
                      void navigate(pathsRouter.productNew, {
                        state: { duplicateFrom: template },
                      });
                    }}
                  >
                    <CopyIcon aria-hidden="true" />
                  </IconButton>
                  <EntityActions
                    isHidden={false}
                    onDelete={() => handleDelete(template.id)}
                    onRestore={() => undefined}
                    deleteBusy={removeMutation.isPending}
                    deleteCaption={productDeleteCaption(unitCount)}
                  />
                </div>
              )
            }
            content={
              <>
                {summary ? (
                  <Typography
                    variant="caption"
                    className="text-muted-foreground"
                  >
                    {summary}
                  </Typography>
                ) : null}
                <Fact label="Ожидаемые часы" value={hours ?? "не указано"} />
                <Typography variant="caption">
                  В наличии: {stockOf(stock, template.id)}
                </Typography>
              </>
            }
          />
        );
      })}
    </CardGrid>
  );
}
