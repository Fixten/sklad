import pathsRouter from "@/router/paths.router";

const productPaletteActions = [
  {
    value: "product-new",
    label: "Добавить изделие",
    to: pathsRouter.productNew,
  },
  {
    value: "product-templates",
    label: "Шаблоны",
    to: pathsRouter.productTemplates,
  },
] as const;

export default productPaletteActions;
