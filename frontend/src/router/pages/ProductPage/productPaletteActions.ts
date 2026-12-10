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
  {
    value: "product-template-new",
    label: "Добавить шаблон",
    to: pathsRouter.productTemplateNew,
  },
] as const;

export default productPaletteActions;
