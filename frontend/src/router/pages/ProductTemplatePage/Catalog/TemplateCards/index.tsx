import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { generatePath, useNavigate } from "react-router";

import useMaterialData from "@/features/Material/useMaterial";
import useMaterialTypeData from "@/features/MaterialType/useMaterialType";
import useProductTemplateData, {
  productTemplateQueryKey,
  useProductTemplateMutations,
} from "@/features/ProductTemplate/useProductTemplate";
import useVariantData from "@/features/Variant/useVariant";
import summarizeNames from "@/lib/summarizeNames";
import pathsRouter from "@/router/paths.router";
import CatalogCard from "@ui/CatalogCard";
import EntityActions from "@ui/EntityActions";
import Fact from "@ui/Fact";
import { CopyIcon } from "@ui/Icon";
import IconButton from "@ui/IconButton";
import { toastError, toastSuccess } from "@ui/Toast";
import Typography from "@ui/Typography";

import CardGrid from "../CardGrid";

interface Props {
  query: string;
  showHidden: boolean;
  setHasHidden: (value: boolean) => void;
}

export default function TemplateCards(props: Props) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const templates = useProductTemplateData();
  const materials = useMaterialData();
  const types = useMaterialTypeData();
  const variants = useVariantData();
  const { removeMutation, restoreMutation } = useProductTemplateMutations();

  const materialMap = materials.getMap();
  const typeMap = types.getMap();
  const variantMap = variants.getMap();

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
  const visible = props.showHidden
    ? matching
    : matching.filter((template) => !template.deleted_at);

  const { setHasHidden } = props;
  useEffect(() => {
    setHasHidden(matching.some((template) => !!template.deleted_at));
  }, [matching, setHasHidden]);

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
      toastError("Не удалось удалить шаблон");
    }
  };

  const handleRestore = (id: number) => {
    restoreMutation.mutate(id, {
      onSuccess: () => toastSuccess("Восстановлено"),
      onError: () => toastError("Не удалось восстановить шаблон"),
    });
  };

  const isLoading =
    templates.query.isLoading ||
    materials.query.isLoading ||
    types.query.isLoading ||
    variants.query.isLoading;
  const isError =
    templates.query.isError ||
    materials.query.isError ||
    types.query.isError ||
    variants.query.isError;

  return (
    <CardGrid
      loading={isLoading}
      error={isError}
      count={visible.length}
      empty={
        <Typography
          variant="caption"
          className="text-muted-foreground col-span-full py-8 text-center"
        >
          {query ? "Ничего не найдено" : "Шаблонов пока нет"}
        </Typography>
      }
    >
      {visible.map((template) => {
        const names = template.materials
          .map((row) => {
            const label = variantLabel(row.material_variant_id);
            if (!label) return undefined;
            if (label.materialName) {
              return `${label.materialName} - ${label.name}`;
            }
            return label.name;
          })
          .filter((name): name is string => !!name);
        const summary = summarizeNames(names);
        const hours = template.expected_production_work_hours;
        const hidden = Boolean(template.deleted_at);

        return (
          <CatalogCard
            key={template.id}
            title={template.name}
            to={generatePath(pathsRouter.productTemplate, {
              id: String(template.id),
            })}
            description={template.description ?? undefined}
            hidden={hidden}
            actions={
              hidden ? (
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
                      void navigate(pathsRouter.productTemplateNew, {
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
                    deleteCaption="Если шаблон используется изделиями, он будет скрыт, а не удалён."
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
              </>
            }
          />
        );
      })}
    </CardGrid>
  );
}
