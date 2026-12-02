import { generatePath, useNavigate } from "react-router";

import useMaterialData from "@/features/Material/useMaterial";
import useMaterialTypeData from "@/features/MaterialType/useMaterialType";
import useProductTemplateData from "@/features/ProductTemplate/useProductTemplate";
import useVariantData from "@/features/Variant/useVariant";
import summarizeNames from "@/lib/summarizeNames";
import pathsRouter from "@/router/paths.router";
import { CopyIcon } from "@ui/Icon";
import IconButton from "@ui/IconButton";
import Typography from "@ui/Typography";

import CardGrid from "../CardGrid";
import CatalogCard from "../CatalogCard";

interface Props {
  query: string;
}

export default function TemplateCards(props: Props) {
  const navigate = useNavigate();
  const templates = useProductTemplateData();
  const materials = useMaterialData();
  const types = useMaterialTypeData();
  const variants = useVariantData();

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

  const visible = templates
    .getActiveData()
    .filter((template) => templateSearchText(template).includes(query));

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
          .map((row) => variantLabel(row.material_variant_id)?.name)
          .filter((name): name is string => !!name);
        const summary = summarizeNames(names);
        const hours = template.expected_production_work_hours;

        return (
          <CatalogCard
            key={template.id}
            title={template.name}
            to={generatePath(pathsRouter.productTemplate, {
              id: String(template.id),
            })}
            description={template.description ?? undefined}
            actions={
              template.deleted_at ? undefined : (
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
              )
            }
            content={
              <>
                {summary ? (
                  <Typography variant="caption">{summary}</Typography>
                ) : null}
                <Typography variant="caption">
                  Ожидаемые часы: {hours ?? "не указано"}
                </Typography>
              </>
            }
          />
        );
      })}
    </CardGrid>
  );
}
