import { generatePath, useNavigate } from "react-router";

import useProductItemData from "@/features/ProductItem/useProductItem";
import useProductTemplateData from "@/features/ProductTemplate/useProductTemplate";
import PageLayout from "@/layout/PageLayout";
import { formatAmount } from "@/lib/amount";
import CardGrid from "@/router/pages/ProductTemplatePage/Catalog/CardGrid";
import pathsRouter from "@/router/paths.router";
import CatalogCard from "@ui/CatalogCard";
import CommandPalette from "@ui/CommandPalette";
import Fact from "@ui/Fact";
import Typography from "@ui/Typography";

import ProductCardActions from "./ProductCardActions";
import productPaletteActions from "./productPaletteActions";

export default function ProductPage() {
  const navigate = useNavigate();
  const items = useProductItemData();
  const templates = useProductTemplateData();

  const templateMap = templates.getMap();
  const rows = items.getAllData();

  return (
    <PageLayout title="Изделия">
      <CommandPalette
        heading="Действия"
        emptyMessage="Ничего не нашлось"
        items={productPaletteActions.map((action) => ({
          value: action.value,
          label: action.label,
          onSelect: () => {
            void navigate(action.to);
          },
        }))}
      />
      <CardGrid
        loading={items.query.isLoading}
        error={items.query.isError}
        count={rows.length}
        empty={
          <Typography
            variant="caption"
            className="text-muted-foreground col-span-full py-8 text-center"
          >
            Изделий пока нет
          </Typography>
        }
      >
        {rows.map((item) => {
          const template = templateMap.get(item.product_template_id);

          return (
            <CatalogCard
              key={item.id}
              title={
                template?.name ?? `Шаблон #${String(item.product_template_id)}`
              }
              to={generatePath(pathsRouter.productItem, {
                id: String(item.id),
              })}
              description={`Изделие #${String(item.id)}`}
              actions={<ProductCardActions id={item.id} />}
              content={
                <>
                  <Fact label="Дата" value={item.created_at.slice(0, 10)} />
                  <Fact label="Статус" value={item.status} />
                  {item.cost ? (
                    <Fact
                      label="Стоимость"
                      value={`${formatAmount(item.cost.total_cost)} ₽`}
                    />
                  ) : (
                    <Typography
                      variant="caption"
                      className="text-muted-foreground"
                    >
                      Стоимость не рассчитана
                    </Typography>
                  )}
                </>
              }
            />
          );
        })}
      </CardGrid>
    </PageLayout>
  );
}
